// ─── Scheduling API Service (Mobile) ──────────────────────────────────────────
// All calls go to NUPAL-Core-Services /api/scheduling/…

import { apiClient as baseClient } from './baseClient';
import {
    Block,
    CourseSession,
    SchedulePreferences,
    RecommendationResult,
} from '../../types/scheduling';

// ── Types returned by backend (mirrors SchedulingDtos.cs) ─────────────────────

// The backend already returns camelCase-friendly DTOs; we just alias them.
// Wait, the backend was fixed to return PascalCase properties like CourseId!
type ApiCourseSession = Omit<CourseSession, 'courseId'> & { CourseId: string; CourseName: string; Instructor: string; Day: string; Start: string; End: string; Room?: string; Section?: string; Subtype?: string; InstructorType?: string; Color?: string; courseId?: string; courseName?: string; instructor?: string; day?: string; start?: string; end?: string; room?: string; section?: string; subtype?: string; instructorType?: string; color?: string };
type ApiBlock = { BlockId?: string; blockId?: string; Semester?: string; semester?: string; TotalCredits?: number; totalCredits?: number; Courses?: ApiCourseSession[]; courses?: ApiCourseSession[] };
type ApiRecommendation = {
    Block?: ApiBlock; block?: ApiBlock;
    MatchScore?: number; matchScore?: number;
    Reasons?: string[]; reasons?: string[];
    Breakdown?: { Similarity?: number; Coverage?: number; Compactness?: number; DayBonus?: number; similarity?: number; coverage?: number; compactness?: number; dayBonus?: number };
    breakdown?: { Similarity?: number; Coverage?: number; Compactness?: number; DayBonus?: number; similarity?: number; coverage?: number; compactness?: number; dayBonus?: number };
};

const PALETTE = [
    "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444",
    "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1",
    "#14b8a6", "#a855f7", "#0ea5e9", "#d946ef", "#22c55e",
];

function assignColors(courses: ApiCourseSession[]): ApiCourseSession[] {
    const colorMap = new Map<string, string>();
    let colorIdx = 0;
    
    return courses.map(c => {
        const name = c.CourseName || c.courseName || '';
        let color = colorMap.get(name);
        if (!color) {
            color = PALETTE[colorIdx++ % PALETTE.length];
            colorMap.set(name, color);
        }
        return { ...c, Color: color, color };
    });
}

// ── Normalise API response → camelCase frontend types ──────────────
function normaliseBlock(b: ApiBlock): Block {
    const rawCourses = b.Courses || b.courses || [];
    const coloredCourses = assignColors(rawCourses);
    return {
        blockId: b.BlockId || b.blockId || '',
        semester: b.Semester || b.semester,
        totalCredits: b.TotalCredits || b.totalCredits || 0,
        courses: coloredCourses.map(c => ({
            courseId: c.CourseId || c.courseId || '',
            courseName: c.CourseName || c.courseName || '',
            instructor: c.Instructor || c.instructor || 'TBA',
            day: (c.Day || c.day || '') as CourseSession['day'],
            start: c.Start || c.start || '',
            end: c.End || c.end || '',
            room: c.Room || c.room,
            section: c.Section || c.section,
            subtype: c.Subtype || c.subtype,
            instructorType: c.InstructorType || c.instructorType,
            color: c.Color || c.color,
        })),
    };
}

function normaliseRecommendation(r: ApiRecommendation): RecommendationResult {
    const breakdown = r.Breakdown || r.breakdown || {};
    return {
        block: normaliseBlock(r.Block || r.block || {}),
        matchScore: r.MatchScore ?? r.matchScore ?? 0,
        reasons: r.Reasons || r.reasons || [],
        breakdown: {
            similarity: breakdown.Similarity ?? breakdown.similarity ?? 0,
            coverage: breakdown.Coverage ?? breakdown.coverage ?? 0,
            compactness: breakdown.Compactness ?? breakdown.compactness ?? 0,
            dayBonus: breakdown.DayBonus ?? breakdown.dayBonus ?? 0,
        },
    };
}

export interface CourseMapping {
    id?: string;
    courseCode: string;
    policyName: string;
    blockNames: string[];
    trackNames: string[];
    academicPlanNames: string[];
}

// ── API calls ─────────────────────────────────────────────────────────────────

/** Returns all raw blocks (or filtered by level: JR | SO | SR). */
export async function getBlocks(level?: string): Promise<Block[]> {
    const qs = level ? `?level=${encodeURIComponent(level)}` : '';
    const raw = await baseClient.get<ApiBlock[]>(`/api/scheduling/blocks${qs}`);
    return raw.map(normaliseBlock);
}

/** Returns a single block by its ID (e.g. "CS-JR-1A"). */
export async function getBlock(blockId: string): Promise<Block> {
    const raw = await baseClient.get<ApiBlock>(`/api/scheduling/blocks/${encodeURIComponent(blockId)}`);
    return normaliseBlock(raw);
}

/** Returns all unique course names for the given level. */
export async function getCourseNames(level?: string): Promise<string[]> {
    const qs = level ? `?level=${encodeURIComponent(level)}` : '';
    return baseClient.get<string[]>(`/api/scheduling/courses${qs}`);
}

/** Returns all unique instructor names for the given level. */
export async function getInstructors(level?: string): Promise<string[]> {
    const qs = level ? `?level=${encodeURIComponent(level)}` : '';
    return baseClient.get<string[]>(`/api/scheduling/instructors${qs}`);
}

/** Returns categorized instructors for selected courses. */
export async function getCategorizedInstructors(
    courseNames: string[],
    level?: string
): Promise<{ doctors: string[], tas: string[] }> {
    const qs = level ? `?level=${encodeURIComponent(level)}` : '';
    const raw = await baseClient.post<{ doctors: string[], tas: string[] }>(`/api/scheduling/instructors/categorized${qs}`, courseNames);
    return raw;
}

export interface RecommendationRequestPayload {
    Preferences: SchedulePreferences;
    DesiredCourseNames: string[];
    TopN: number;
    MatchCoursesOnly?: boolean;
}

/** Runs the backend recommender and returns ranked blocks. */
export async function getRecommendations(
    payload: RecommendationRequestPayload
): Promise<RecommendationResult[]> {
    const body = {
        Preferences: {
            Level: payload.Preferences.level,
            PreferredDays: payload.Preferences.preferredDays,
            NumPreferredDays: payload.Preferences.numPreferredDays,
            DayMode: payload.Preferences.dayMode,
            MaxDaysPerWeek: payload.Preferences.maxDaysPerWeek,
            MaxGapHours: payload.Preferences.maxGapHours,
            EarliestTime: payload.Preferences.earliestTime,
            LatestTime: payload.Preferences.latestTime,
            PreferredInstructors: payload.Preferences.preferredInstructors,
            ScheduleType: payload.Preferences.scheduleType,
        },
        DesiredCourseNames: payload.DesiredCourseNames,
        TopN: payload.TopN,
        MatchCoursesOnly: payload.MatchCoursesOnly || false,
    };

    const raw = await baseClient.post<ApiRecommendation[]>('/api/scheduling/recommend', body);
    return raw.map(normaliseRecommendation);
}

/** Returns all course name mappings from the DB. */
export async function getCourseMappings(): Promise<CourseMapping[]> {
    return baseClient.get<CourseMapping[]>('/api/CourseMapping/all');
}

/** Returns the currently active semester from system settings. */
export async function getActiveSemester(): Promise<string> {
    const data = await baseClient.get<{ semester: string }>('/api/scheduling/active-semester');
    return data.semester;
}

export interface RegisterSchedulePayload {
    studentId: string;
    studentName: string;
    studentEmail: string;
    selectedBlock: Block;
    isFromRecommendation: boolean;
    isFromRl: boolean;
    isModified: boolean;
}

export async function registerSchedule(payload: RegisterSchedulePayload): Promise<{ message: string; registrationId: string }> {
    return baseClient.post<{ message: string; registrationId: string }>('/api/scheduling/register', payload);
}

/** Returns the student's current active (Pending/Approved) registration. */
export async function getMyRegistration(): Promise<any> {
    return baseClient.get<any>('/api/scheduling/my-registration');
}

/** Returns the student's most recent registration (including Rejected ones). */
export async function getLatestRegistration(): Promise<any> {
    return baseClient.get<any>('/api/scheduling/latest-registration');
}

function normalizeRegistration(reg: any | null | undefined): any | null {
    if (!reg) return null;
    const selectedBlock = reg.selectedBlock ?? reg.selected_block ?? reg.SelectedBlock;
    return { ...reg, selectedBlock };
}

function normalizeScheduleResponse(raw: any | null): {
    activeRegistration: any | null;
    latestRegistration: any | null;
} {
    if (!raw) return { activeRegistration: null, latestRegistration: null };
    return {
        activeRegistration: normalizeRegistration(
            raw.activeRegistration ?? raw.ActiveRegistration ?? null,
        ),
        latestRegistration: normalizeRegistration(
            raw.latestRegistration ?? raw.LatestRegistration ?? null,
        ),
    };
}

/**
 * Primary entry point for My Schedule.
 * Tries GET /api/scheduling/my-schedule first; if that 404s, falls back to
 * calling getMyRegistration + getLatestRegistration in parallel (mirrors web).
 */
export async function getMySchedule(): Promise<{
    activeRegistration: any | null;
    latestRegistration: any | null;
}> {
    try {
        const raw = await baseClient.get<any>('/api/scheduling/my-schedule');
        return normalizeScheduleResponse(raw);
    } catch {
        const [active, latest] = await Promise.all([
            getMyRegistration().catch(() => null),
            getLatestRegistration().catch(() => null),
        ]);
        return {
            activeRegistration: normalizeRegistration(active),
            latestRegistration: normalizeRegistration(latest),
        };
    }
}

export const schedulingApi = {
    getBlocks,
    getBlock,
    getCourseNames,
    getInstructors,
    getCategorizedInstructors,
    getRecommendations,
    getCourseMappings,
    getActiveSemester,
    registerSchedule,
    getMyRegistration,
    getLatestRegistration,
    getMySchedule,
};
