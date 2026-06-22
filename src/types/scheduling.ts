// ─── Scheduling Module Types ──────────────────────────────────────────────────

export type DayOfWeek = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export type ScheduleType = 'compact' | 'balanced' | 'light';

/** A single course session placed in the weekly timetable */
export interface CourseSession {
    courseId: string;
    courseName: string;
    instructor: string;
    day: DayOfWeek;
    /** e.g. \"08:00\" */
    start: string;
    /** e.g. \"10:00\" */
    end: string;
    room?: string;
    /** Hex color for the course block – auto-assigned if omitted */
    color?: string;

    // University specific fields
    status?: string;
    section?: string;
    session?: string;
    subtype?: string;
    type?: string;
    duration?: string;
    credits?: number;
    creditType?: string;
}

/** A block is a pre-packaged set of courses provided by the university */
export interface Block {
    blockId: string;
    semester?: string;
    totalCredits: number;
    courses: CourseSession[];
}

/** Preferences gathered in the Smart Recommendation wizard */
export interface SchedulePreferences {
    /** Which year-level blocks to filter by */
    level: 'FR' | 'JR' | 'SO' | 'SR' | 'ALL' | '';
    /** Specific days the student prefers (optional) */
    preferredDays: DayOfWeek[];
    /** Number of campus days preferred — used when preferredDays is empty */
    numPreferredDays?: number;
    /** Whether the student is picking specific days or just a count */
    dayMode: 'specific' | 'count';
    /** Hard limit: max days per week */
    maxDaysPerWeek: number;
    /** Hard limit: max idle gap (hours) between sessions on the same day */
    maxGapHours: number;
    /** Preferred time window – earliest session start */
    earliestTime: string; // "HH:MM"
    /** Preferred time window – latest session end */
    latestTime: string;   // "HH:MM"
    /** Preferred instructors (display names) */
    preferredInstructors: string[];
    /** Schedule shape, used as a soft scoring hint */
    scheduleType: ScheduleType;
    /** Whether to hide completed courses in recommendations */
    hideCompleted?: boolean;
}

/** A single recommendation result */
export interface RecommendationResult {
    block: Block;
    matchScore: number; // 0–100
    reasons: string[];
    /** Score breakdown for display */
    breakdown: {
        similarity: number;
        coverage: number;
        compactness: number;
        dayBonus: number;
    };
}

/** A course the student is eligible to take next semester */
export interface EligibleCourse {
    courseId: string;
    courseName: string;
    level: 'JR' | 'SO' | 'SR';
    prerequisitesMet: boolean;
}
