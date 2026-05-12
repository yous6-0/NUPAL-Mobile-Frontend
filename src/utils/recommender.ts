// ─── TypeScript port of the Python Block Recommender v2 ──────────────────────
// Implements: weighted cosine similarity, coverage, compactness,
//             day-count bonus, hard constraint filter, diversity filter.

import { ALL_RAW_BLOCKS, RawBlock, RawBlockCourse } from '../data/blocks/index';
import { Block, CourseSession, DayOfWeek, EligibleCourse, RecommendationResult, SchedulePreferences } from '../types/scheduling';

// ── Constants ────────────────────────────────────────────────────────────────
const DAYS_ORDER: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_TO_IDX: Record<string, number> = Object.fromEntries(DAYS_ORDER.map((d, i) => [d, i]));

const SLOT_START_MIN = 7 * 60;    // 07:00
const SLOT_END_MIN   = 21 * 60;   // 21:00
const SLOT_SIZE_MIN  = 30;
const NUM_SLOTS      = (SLOT_END_MIN - SLOT_START_MIN) / SLOT_SIZE_MIN; // 28

const DIVERSITY_THRESHOLD = 0.85;

const BLEND = { similarity: 0.55, coverage: 0.25, compactness: 0.20 };

// Course palette (cycles through if more courses than colors)
const PALETTE = [
    '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444',
    '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1',
    '#14b8a6', '#a855f7', '#0ea5e9', '#d946ef', '#22c55e',
];

// ── Time helpers ─────────────────────────────────────────────────────────────
function parseTime(t: string): number | null {
    const s = (t || '').trim();
    if (!s) return null;
    const [h, m] = s.split(':');
    const mins = parseInt(h, 10) * 60 + parseInt(m || '0', 10);
    return isNaN(mins) ? null : mins;
}

function timeSlots(start: string, end: string): number[] {
    const s = parseTime(start), e = parseTime(end);
    if (s === null || e === null || e <= s) return [];
    const slots: number[] = [];
    for (let i = 0; i < NUM_SLOTS; i++) {
        const slotStart = SLOT_START_MIN + i * SLOT_SIZE_MIN;
        const slotEnd   = slotStart + SLOT_SIZE_MIN;
        if (s < slotEnd && e > slotStart) slots.push(i);
    }
    return slots;
}

// ── Raw feature extraction ───────────────────────────────────────────────────
type RawFeatures = {
    blockId: string;
    level: string;
    courses: Set<string>;
    instructors: Set<string>;
    days: Set<string>;
    timeSlots: Set<number>;
    numDays: number;
    totalHours: number;
    daySlots: Record<string, number[]>; // day → sorted slot indices
};

function extractFeatures(block: RawBlock): RawFeatures {
    const courses     = new Set<string>();
    const instructors = new Set<string>();
    const days        = new Set<string>();
    const allSlots    = new Set<number>();
    const daySlots: Record<string, Set<number>> = {};
    let totalMins = 0;

    for (const c of block.courses) {
        const name = (c.course_name || '').trim().toLowerCase();
        if (name) courses.add(name);

        const instr = (c.instructor || '').trim().toLowerCase();
        if (instr && !['', 'unknown', 'tba', 'tbd', 'n/a'].includes(instr)) {
            instructors.add(instr);
        }

        const day = (c.day || '').trim();
        const slots = timeSlots(c.start_time || '', c.end_time || '');

        if (day) {
            days.add(day);
            if (!daySlots[day]) daySlots[day] = new Set();
            slots.forEach(s => daySlots[day].add(s));
        }
        slots.forEach(s => allSlots.add(s));

        const s = parseTime(c.start_time || ''), e = parseTime(c.end_time || '');
        if (s !== null && e !== null && e > s) totalMins += (e - s);
    }

    const daySlotsSorted: Record<string, number[]> = {};
    for (const [d, set] of Object.entries(daySlots)) {
        daySlotsSorted[d] = [...set].sort((a, b) => a - b);
    }

    return {
        blockId:    block.block_id,
        level:      block.level,
        courses,
        instructors,
        days,
        timeSlots:  allSlots,
        numDays:    days.size,
        totalHours: Math.round(totalMins / 60 * 10) / 10,
        daySlots:   daySlotsSorted,
    };
}

// ── Vocabulary ───────────────────────────────────────────────────────────────
type Vocab = {
    courses:        string[];
    instructors:    string[];
    courseIdx:      Record<string, number>;
    instructorIdx:  Record<string, number>;
};

function buildVocab(features: RawFeatures[]): Vocab {
    const allCourses     = new Set<string>();
    const allInstructors = new Set<string>();
    for (const f of features) {
        f.courses.forEach(c => allCourses.add(c));
        f.instructors.forEach(i => allInstructors.add(i));
    }
    const courses     = [...allCourses].sort();
    const instructors = [...allInstructors].sort();
    return {
        courses,
        instructors,
        courseIdx:     Object.fromEntries(courses.map((c, i) => [c, i])),
        instructorIdx: Object.fromEntries(instructors.map((c, i) => [c, i])),
    };
}

// ── Vectorisation ────────────────────────────────────────────────────────────
function vecLen(vocab: Vocab) { return vocab.courses.length + vocab.instructors.length + DAYS_ORDER.length + NUM_SLOTS; }

function vectoriseBlock(f: RawFeatures, vocab: Vocab): number[] {
    const v = new Array<number>(vecLen(vocab)).fill(0);
    let offset = 0;
    f.courses.forEach(c => { if (vocab.courseIdx[c] !== undefined) v[offset + vocab.courseIdx[c]] = 1; });
    offset += vocab.courses.length;
    f.instructors.forEach(i => { if (vocab.instructorIdx[i] !== undefined) v[offset + vocab.instructorIdx[i]] = 1; });
    offset += vocab.instructors.length;
    f.days.forEach(d => { const idx = DAY_TO_IDX[d]; if (idx !== undefined) v[offset + idx] = 1; });
    offset += DAYS_ORDER.length;
    f.timeSlots.forEach(s => { if (s >= 0 && s < NUM_SLOTS) v[offset + s] = 1; });
    return v;
}

function vectorisePrefs(prefs: SchedulePreferences, vocab: Vocab): { pv: number[], wv: number[] } {
    const nc = vocab.courses.length, ni = vocab.instructors.length;
    const total = vecLen(vocab);
    const pv = new Array<number>(total).fill(0);
    const wv = new Array<number>(total).fill(1);
    let offset = 0;
    const W = { courses: 5.0, instructors: 2.5, days: 1.5, timeSlots: 1.0 };

    // Courses — not used directly in the pref vector (coverage handles this),
    // but we do set bits for preferred instructors
    offset += nc;

    // Instructors
    for (const instr of prefs.preferredInstructors) {
        const key = instr.toLowerCase().trim();
        if (vocab.instructorIdx[key] !== undefined) pv[offset + vocab.instructorIdx[key]] = 1;
    }
    wv.fill(W.instructors, offset, offset + ni);
    offset += ni;

    // Days
    if (prefs.dayMode === 'specific') {
        for (const day of prefs.preferredDays) {
            const idx = DAY_TO_IDX[day];
            if (idx !== undefined) pv[offset + idx] = 1;
        }
    }
    wv.fill(W.days, offset, offset + DAYS_ORDER.length);
    offset += DAYS_ORDER.length;

    // Time range
    const tsSlots = timeSlots(prefs.earliestTime, prefs.latestTime);
    for (const s of tsSlots) pv[offset + s] = 1;
    wv.fill(W.timeSlots, offset, offset + NUM_SLOTS);

    return { pv, wv };
}

// ── Scoring helpers ───────────────────────────────────────────────────────────
function weightedCosine(a: number[], b: number[], w: number[]): number {
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < a.length; i++) {
        const wa = a[i] * w[i], wb = b[i] * w[i];
        dot  += wa * wb;
        normA += wa * wa;
        normB += wb * wb;
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom > 0 ? dot / denom : 0;
}

function coverage(desiredCourses: string[], f: RawFeatures): number {
    if (desiredCourses.length === 0) return 1.0;
    const desired = new Set(desiredCourses.map(c => c.toLowerCase().trim()));
    let matched = 0;
    for (const c of desired) if (f.courses.has(c)) matched++;
    return matched / desired.size;
}

function compactness(f: RawFeatures): number {
    let totalIdle = 0;
    for (const [, slots] of Object.entries(f.daySlots)) {
        if (slots.length < 2) continue;
        const span = slots[slots.length - 1] - slots[0] + 1;
        const unique = new Set(slots).size;
        totalIdle += (span - unique);
    }
    return 1 / (1 + totalIdle);
}

function maxGapHours(f: RawFeatures): number {
    let max = 0;
    for (const [, slots] of Object.entries(f.daySlots)) {
        for (let i = 0; i < slots.length - 1; i++) {
            const gap = (slots[i + 1] - slots[i] - 1) * SLOT_SIZE_MIN / 60;
            if (gap > max) max = gap;
        }
    }
    return max;
}

function dayCountScore(f: RawFeatures, numPreferred?: number): number {
    if (numPreferred === undefined || numPreferred === null) return 1.0;
    return 1.0 / (1 + Math.abs(f.numDays - numPreferred));
}

// ── Hard constraint check ────────────────────────────────────────────────────
function passesHardConstraints(f: RawFeatures, prefs: SchedulePreferences): boolean {
    if (f.numDays > prefs.maxDaysPerWeek) return false;
    if (prefs.maxGapHours > 0 && maxGapHours(f) > prefs.maxGapHours) return false;
    return true;
}

// ── Diversity filter ─────────────────────────────────────────────────────────
function diversityFilter(
    candidates: ScoredBlock[],
    vecs: Record<string, number[]>,
    topN: number,
): ScoredBlock[] {
    const selected: ScoredBlock[] = [];
    const selectedVecs: number[][] = [];

    for (const c of candidates) {
        const vec = vecs[c.blockId];
        if (!vec) continue;
        let tooSimilar = false;
        for (const sv of selectedVecs) {
            let dot = 0, nA = 0, nB = 0;
            for (let i = 0; i < vec.length; i++) { dot += vec[i] * sv[i]; nA += vec[i] ** 2; nB += sv[i] ** 2; }
            const d = Math.sqrt(nA) * Math.sqrt(nB);
            if (d > 0 && dot / d >= DIVERSITY_THRESHOLD) { tooSimilar = true; break; }
        }
        if (!tooSimilar) { selected.push(c); selectedVecs.push(vec); }
        if (selected.length >= topN) break;
    }

    if (selected.length < topN) {
        const remaining = candidates.filter(c => !selected.includes(c));
        selected.push(...remaining.slice(0, topN - selected.length));
    }
    return selected;
}

// ── Convert raw block → frontend Block ───────────────────────────────────────
const courseColorMap: Record<string, string> = {};
let colorIdx = 0;
function getCourseColor(name: string): string {
    const key = name.toLowerCase();
    if (!courseColorMap[key]) {
        courseColorMap[key] = PALETTE[colorIdx % PALETTE.length];
        colorIdx++;
    }
    return courseColorMap[key];
}

export function rawBlockToFrontend(raw: RawBlock): Block {
    const courses: CourseSession[] = raw.courses
        .filter(c => c.start_time && c.end_time)
        .map(c => ({
            courseId:   c.course_name.replace(/\s+/g, '_').toUpperCase().slice(0, 12),
            courseName: c.course_name,
            instructor: c.instructor || 'TBA',
            day:        c.day as DayOfWeek,
            start:      formatTime(c.start_time),
            end:        formatTime(c.end_time),
            room:       c.room,
            section:    c.section,
            subtype:    c.type === 'L' ? 'Lecture' : c.type === 'T' ? 'Tutorial' : c.type,
            color:      getCourseColor(c.course_name),
        }));

    return {
        blockId:      raw.block_id,
        totalCredits: 0,
        courses,
    };
}

/** Normalise \"8:30\" → \"08:30\" */
function formatTime(t: string): string {
    const p = parseTime(t);
    if (p === null) return t;
    return `${String(Math.floor(p / 60)).padStart(2, '0')}:${String(p % 60).padStart(2, '0')}`;
}

// ── Public types ─────────────────────────────────────────────────────────────
export type ScoredBlock = {
    blockId:     string;
    level:       string;
    finalScore:  number;
    similarity:  number;
    coverage:    number;
    compactness: number;
    dayBonus:    number;
    numDays:     number;
    totalHours:  number;
    maxGapH:     number;
    courses:     string[];
    instructors: string[];
    days:        string[];
    block:       Block;
};

// ── Main entry point ─────────────────────────────────────────────────────────
export function runRecommender(
    prefs: SchedulePreferences,
    desiredCourseNames: string[],
    topN: number = 5,
): RecommendationResult[] {
    // 1. Filter by level
    const levelFilter = prefs.level.toUpperCase();
    const levelBlocks = levelFilter
        ? ALL_RAW_BLOCKS.filter(b => b.level.toUpperCase() === levelFilter)
        : ALL_RAW_BLOCKS;

    // 2. Extract features
    const allFeatures = levelBlocks.map(extractFeatures);

    // 3. Build vocabulary
    const vocab = buildVocab(allFeatures);

    // 4. Build preference vector
    const { pv, wv } = vectorisePrefs(prefs, vocab);

    // 5. Score each block
    const scored: ScoredBlock[] = [];
    for (let i = 0; i < levelBlocks.length; i++) {
        const raw = levelBlocks[i];
        const f   = allFeatures[i];

        if (!passesHardConstraints(f, prefs)) continue;

        const bvec   = vectoriseBlock(f, vocab);
        const sim    = weightedCosine(pv, bvec, wv);
        const cov    = coverage(desiredCourseNames, f);
        const comp   = compactness(f);
        const dayB   = prefs.dayMode === 'count'
            ? dayCountScore(f, prefs.numPreferredDays)
            : 1.0;

        const combined = BLEND.similarity * sim + BLEND.coverage * cov + BLEND.compactness * comp;
        const final    = combined * dayB;

        scored.push({
            blockId:     f.blockId,
            level:       f.level,
            finalScore:  final,
            similarity:  sim,
            coverage:    cov,
            compactness: comp,
            dayBonus:    dayB,
            numDays:     f.numDays,
            totalHours:  f.totalHours,
            maxGapH:     maxGapHours(f),
            courses:     [...f.courses].map(c => c.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')),
            instructors: [...f.instructors].map(i => i.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')),
            days:        [...f.days].sort((a, b) => (DAY_TO_IDX[a] ?? 9) - (DAY_TO_IDX[b] ?? 9)),
            block:       rawBlockToFrontend(raw),
        });
    }

    // 6. Sort by final score
    scored.sort((a, b) => b.finalScore - a.finalScore);

    // 7. Build lookup for diversity filter
    const vecMap: Record<string, number[]> = {};
    for (let i = 0; i < levelBlocks.length; i++) {
        vecMap[allFeatures[i].blockId] = vectoriseBlock(allFeatures[i], vocab);
    }

    // 8. Diversity filter
    const top = diversityFilter(scored, vecMap, topN);

    // 9. Convert to RecommendationResult
    return top.map((s, rank) => {
        const matchScore = Math.round(s.finalScore * 100);
        const reasons: string[] = [];

        if (s.coverage >= 0.8) reasons.push(`Covers ${Math.round(s.coverage * 100)}% of your desired courses`);
        if (s.compactness >= 0.7) reasons.push('Compact schedule with minimal gaps');
        if (s.dayBonus >= 0.8 && prefs.dayMode === 'count') reasons.push(`Matches your preferred ${prefs.numPreferredDays}-day schedule`);
        if (s.similarity >= 0.5 && prefs.preferredInstructors.length > 0) reasons.push('Includes preferred instructor(s)');
        if (s.numDays <= 3) reasons.push(`${s.numDays}-day campus schedule`);
        if (s.maxGapH <= 1) reasons.push('No long gaps between sessions');
        if (reasons.length === 0) reasons.push(`Block ${s.blockId} — Score: ${matchScore}`);

        return {
            block:      s.block,
            matchScore,
            reasons,
            breakdown: {
                similarity:  Math.round(s.similarity  * 100) / 100,
                coverage:    Math.round(s.coverage    * 100) / 100,
                compactness: Math.round(s.compactness * 100) / 100,
                dayBonus:    Math.round(s.dayBonus    * 100) / 100,
            },
        };
    });
}

// ── Utility exports ───────────────────────────────────────────────────────────

/** All unique course names across all blocks (for a given level) */
export function getAllCourseNames(level?: string): string[] {
    const blocks = level
        ? ALL_RAW_BLOCKS.filter(b => b.level.toUpperCase() === level.toUpperCase())
        : ALL_RAW_BLOCKS;
    const set = new Set<string>();
    blocks.forEach(b => b.courses.forEach(c => set.add(c.course_name.trim())));
    return [...set].sort();
}

/** All unique instructor names across all blocks (for a given level) */
export function getAllInstructors(level?: string): string[] {
    const blocks = level
        ? ALL_RAW_BLOCKS.filter(b => b.level.toUpperCase() === level.toUpperCase())
        : ALL_RAW_BLOCKS;
    const set = new Set<string>();
    blocks.forEach(b =>
        b.courses.forEach(c => {
            const instr = (c.instructor || '').trim();
            if (instr && !['', 'unknown', 'tba', 'tbd', 'n/a'].includes(instr.toLowerCase())) {
                set.add(instr.trim());
            }
        })
    );
    return [...set].sort();
}

/** Eligible courses for a student (mock — replace with real API data later) */
export const ELIGIBLE_COURSES_MOCK: EligibleCourse[] = [
    { courseId: 'JR-1', courseName: 'Design and Analysis of Algorithms', level: 'JR', prerequisitesMet: true },
    { courseId: 'JR-2', courseName: 'Advanced Computer Programming & Concept', level: 'JR', prerequisitesMet: true },
    { courseId: 'JR-3', courseName: 'Differential Equations', level: 'JR', prerequisitesMet: true },
    { courseId: 'JR-4', courseName: 'Calculus III', level: 'JR', prerequisitesMet: true },
    { courseId: 'JR-5', courseName: 'Communication & Presentation Skills', level: 'JR', prerequisitesMet: true },
    { courseId: 'SO-1', courseName: 'Data Structures and Algorithms', level: 'SO', prerequisitesMet: true },
    { courseId: 'SO-2', courseName: 'Discrete Mathematics', level: 'SO', prerequisitesMet: true },
    { courseId: 'SO-3', courseName: 'Analytical Geometry & Calculus II', level: 'SO', prerequisitesMet: true },
    { courseId: 'SO-4', courseName: 'Electric Circuits (CS)', level: 'SO', prerequisitesMet: true },
    { courseId: 'SR-1', courseName: 'Machine Intelligence', level: 'SR', prerequisitesMet: true },
    { courseId: 'SR-2', courseName: 'Database Systems', level: 'SR', prerequisitesMet: true },
    { courseId: 'SR-3', courseName: 'Introduction to Computer Networks', level: 'SR', prerequisitesMet: true },
    { courseId: 'SR-4', courseName: 'Theory of Computing', level: 'SR', prerequisitesMet: true },
    { courseId: 'SR-5', courseName: 'Data Mining and Analytics', level: 'SR', prerequisitesMet: true },
];
