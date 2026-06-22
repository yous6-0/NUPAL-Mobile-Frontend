import { Block, CourseSession, RecommendationResult } from '../types/scheduling';

// ─── Palette assigned per course (consistent across blocks) ───────────────────
export const COURSE_COLORS: Record<string, string> = {
    CS301: '#3b82f6',  // blue
    CS302: '#10b981',  // emerald
    CS303: '#f59e0b',  // amber
    CS304: '#8b5cf6',  // violet
    CS305: '#ef4444',  // red
    CS401: '#06b6d4',  // cyan
    CS402: '#ec4899',  // pink
    CS403: '#84cc16',  // lime
    CS404: '#f97316',  // orange
    CS405: '#6366f1',  // indigo
    MATH301: '#14b8a6', // teal
    ENG301: '#a855f7', // purple
};

// ─── My Schedule (currently registered courses) ───────────────────────────────
export const MY_SCHEDULE_COURSES: CourseSession[] = [
    {
        courseId: 'CS301',
        courseName: 'Operating Systems',
        status: 'REGISTERED',
        section: '01',
        session: 'Session 01',
        subtype: 'Lecture',
        type: 'Course',
        duration: '2/8/2026 - 5/21/2026',
        credits: 3.00,
        creditType: 'ITCS Credit Courses',
        instructor: 'Dr. Ahmed Hassan',
        day: 'Sunday',
        start: '10:00',
        end: '12:00',
        room: 'H-201',
        color: COURSE_COLORS['CS301'],
    },
    {
        courseId: 'CSCI496',
        courseName: 'Senior Project II',
        status: 'REGISTERED',
        section: '01',
        session: 'Session 01',
        subtype: 'Project',
        type: 'Course',
        duration: '2/8/2026 - 5/21/2026',
        credits: 2.00,
        creditType: 'ITCS Credit Courses',
        instructor: 'Walaa Medhat Asal',
        day: 'Sunday',
        start: '13:00',
        end: '15:00',
        room: 'H-105',
        color: COURSE_COLORS['CS302'],
    },
    {
        courseId: 'COMM401',
        courseName: 'Internship & Service Learning(CS)',
        status: 'REGISTERED',
        section: '01',
        session: 'Session 01',
        subtype: 'Practical',
        type: 'Course',
        duration: '2/8/2026 - 5/21/2026',
        credits: 3.00,
        creditType: 'Credit Courses',
        instructor: 'Ahmed Fathy Elnokrashy',
        day: 'Monday',
        start: '09:00',
        end: '11:00',
        room: 'C-302',
        color: COURSE_COLORS['CS303'],
    },
    {
        courseId: 'AIS411',
        courseName: 'Natural Language Processing',
        status: 'REGISTERED',
        section: '01',
        session: 'Session 01',
        subtype: 'Lecture',
        type: 'Course',
        duration: '2/8/2026 - 5/21/2026',
        credits: 3.00,
        creditType: 'ITCS Credit Courses',
        instructor: 'Dr. Sara Ali',
        day: 'Tuesday',
        start: '10:30',
        end: '12:30',
        room: 'H-102',
        color: COURSE_COLORS['CS304'],
    },
    {
        courseId: 'PSCI201',
        courseName: 'Political Science',
        status: 'REGISTERED',
        section: '02',
        session: 'Session 01',
        subtype: 'Lecture',
        type: 'Course',
        duration: '2/8/2026 - 5/21/2026',
        credits: 3.00,
        creditType: 'University Requirements',
        instructor: 'Dr. Youssef Ibrahim',
        day: 'Tuesday',
        start: '13:30',
        end: '15:00',
        room: 'B-204',
        color: COURSE_COLORS['MATH301'],
    },
];

// ─── Available Blocks ─────────────────────────────────────────────────────────
export const AVAILABLE_BLOCKS: Block[] = [
    {
        blockId: 'CS_L3_B1',
        totalCredits: 15,
        courses: [
            { courseId: 'CS301', courseName: 'Operating Systems', instructor: 'Dr. Ahmed Hassan', day: 'Sunday', start: '10:00', end: '12:00', room: 'H-201', color: COURSE_COLORS['CS301'] },
            { courseId: 'CS302', courseName: 'Database Systems', instructor: 'Dr. Mona Khalil', day: 'Sunday', start: '13:00', end: '15:00', room: 'H-105', color: COURSE_COLORS['CS302'] },
            { courseId: 'CS303', courseName: 'Computer Networks', instructor: 'Dr. Tarek Saad', day: 'Monday', start: '09:00', end: '11:00', room: 'C-302', color: COURSE_COLORS['CS303'] },
            { courseId: 'CS304', courseName: 'Software Engineering', instructor: 'Dr. Sara Ali', day: 'Wednesday', start: '11:00', end: '13:00', room: 'H-102', color: COURSE_COLORS['CS304'] },
            { courseId: 'MATH301', courseName: 'Numerical Analysis', instructor: 'Dr. Youssef Ibrahim', day: 'Thursday', start: '10:00', end: '12:00', room: 'B-204', color: COURSE_COLORS['MATH301'] },
        ],
    },
    {
        blockId: 'CS_L3_B2',
        totalCredits: 15,
        courses: [
            { courseId: 'CS301', courseName: 'Operating Systems', instructor: 'Dr. Rania Farouk', day: 'Monday', start: '08:00', end: '10:00', room: 'H-301', color: COURSE_COLORS['CS301'] },
            { courseId: 'CS302', courseName: 'Database Systems', instructor: 'Dr. Mona Khalil', day: 'Tuesday', start: '10:00', end: '12:00', room: 'H-105', color: COURSE_COLORS['CS302'] },
            { courseId: 'CS303', courseName: 'Computer Networks', instructor: 'Dr. Karim Nasser', day: 'Wednesday', start: '13:00', end: '15:00', room: 'C-205', color: COURSE_COLORS['CS303'] },
            { courseId: 'CS304', courseName: 'Software Engineering', instructor: 'Dr. Sara Ali', day: 'Thursday', start: '09:00', end: '11:00', room: 'H-102', color: COURSE_COLORS['CS304'] },
            { courseId: 'MATH301', courseName: 'Numerical Analysis', instructor: 'Dr. Amira Saleh', day: 'Thursday', start: '13:00', end: '15:00', room: 'B-101', color: COURSE_COLORS['MATH301'] },
        ],
    },
    {
        blockId: 'CS_L3_B3',
        totalCredits: 15,
        courses: [
            { courseId: 'CS301', courseName: 'Operating Systems', instructor: 'Dr. Ahmed Hassan', day: 'Sunday', start: '08:00', end: '10:00', room: 'H-201', color: COURSE_COLORS['CS301'] },
            { courseId: 'CS302', courseName: 'Database Systems', instructor: 'Dr. Layla Mostafa', day: 'Monday', start: '10:00', end: '12:00', room: 'H-110', color: COURSE_COLORS['CS302'] },
            { courseId: 'CS303', courseName: 'Computer Networks', instructor: 'Dr. Tarek Saad', day: 'Tuesday', start: '09:00', end: '11:00', room: 'C-302', color: COURSE_COLORS['CS303'] },
            { courseId: 'CS304', courseName: 'Software Engineering', instructor: 'Dr. Hana Zaki', day: 'Wednesday', start: '08:00', end: '10:00', room: 'H-102', color: COURSE_COLORS['CS304'] },
            { courseId: 'MATH301', courseName: 'Numerical Analysis', instructor: 'Dr. Youssef Ibrahim', day: 'Sunday', start: '13:00', end: '15:00', room: 'B-204', color: COURSE_COLORS['MATH301'] },
        ],
    },
    {
        blockId: 'CS_L4_B1',
        totalCredits: 18,
        courses: [
            { courseId: 'CS401', courseName: 'Artificial Intelligence', instructor: 'Dr. Karim Nasser', day: 'Sunday', start: '10:00', end: '12:00', room: 'H-401', color: COURSE_COLORS['CS401'] },
            { courseId: 'CS402', courseName: 'Machine Learning', instructor: 'Dr. Sara Ali', day: 'Monday', start: '09:00', end: '11:00', room: 'C-401', color: COURSE_COLORS['CS402'] },
            { courseId: 'CS403', courseName: 'Computer Vision', instructor: 'Dr. Layla Mostafa', day: 'Tuesday', start: '11:00', end: '13:00', room: 'H-205', color: COURSE_COLORS['CS403'] },
            { courseId: 'CS404', courseName: 'Deep Learning', instructor: 'Dr. Ahmed Hassan', day: 'Wednesday', start: '10:00', end: '12:00', room: 'H-402', color: COURSE_COLORS['CS404'] },
            { courseId: 'CS405', courseName: 'NLP', instructor: 'Dr. Rania Farouk', day: 'Thursday', start: '09:00', end: '11:00', room: 'C-205', color: COURSE_COLORS['CS405'] },
            { courseId: 'ENG301', courseName: 'Technical Writing', instructor: 'Dr. Amira Saleh', day: 'Wednesday', start: '13:00', end: '14:30', room: 'A-101', color: COURSE_COLORS['ENG301'] },
        ],
    },
    {
        blockId: 'CS_L4_B2',
        totalCredits: 18,
        courses: [
            { courseId: 'CS401', courseName: 'Artificial Intelligence', instructor: 'Dr. Hana Zaki', day: 'Monday', start: '11:00', end: '13:00', room: 'H-401', color: COURSE_COLORS['CS401'] },
            { courseId: 'CS402', courseName: 'Machine Learning', instructor: 'Dr. Karim Nasser', day: 'Sunday', start: '09:00', end: '11:00', room: 'C-401', color: COURSE_COLORS['CS402'] },
            { courseId: 'CS403', courseName: 'Computer Vision', instructor: 'Dr. Layla Mostafa', day: 'Thursday', start: '10:00', end: '12:00', room: 'H-205', color: COURSE_COLORS['CS403'] },
            { courseId: 'CS404', courseName: 'Deep Learning', instructor: 'Dr. Sara Ali', day: 'Tuesday', start: '13:00', end: '15:00', room: 'H-402', color: COURSE_COLORS['CS404'] },
            { courseId: 'CS405', courseName: 'NLP', instructor: 'Dr. Ahmed Hassan', day: 'Wednesday', start: '11:00', end: '13:00', room: 'C-205', color: COURSE_COLORS['CS405'] },
            { courseId: 'ENG301', courseName: 'Technical Writing', instructor: 'Dr. Amira Saleh', day: 'Monday', start: '14:00', end: '15:30', room: 'A-101', color: COURSE_COLORS['ENG301'] },
        ],
    },
    {
        blockId: 'CS_L3_B4',
        totalCredits: 12,
        courses: [
            { courseId: 'CS301', courseName: 'Operating Systems', instructor: 'Dr. Ahmed Hassan', day: 'Sunday', start: '10:00', end: '12:00', room: 'H-201', color: COURSE_COLORS['CS301'] },
            { courseId: 'CS302', courseName: 'Database Systems', instructor: 'Dr. Mona Khalil', day: 'Tuesday', start: '13:00', end: '15:00', room: 'H-105', color: COURSE_COLORS['CS302'] },
            { courseId: 'CS303', courseName: 'Computer Networks', instructor: 'Dr. Tarek Saad', day: 'Thursday', start: '09:00', end: '11:00', room: 'C-302', color: COURSE_COLORS['CS303'] },
            { courseId: 'MATH301', courseName: 'Numerical Analysis', instructor: 'Dr. Youssef Ibrahim', day: 'Tuesday', start: '09:00', end: '11:00', room: 'B-204', color: COURSE_COLORS['MATH301'] },
        ],
    },
];

// ─── All selectable courses (for Smart Recommendation Step 1) ─────────────────
export const ALL_COURSES_LIST = [
    { courseId: 'CS301', courseName: 'Operating Systems' },
    { courseId: 'CS302', courseName: 'Database Systems' },
    { courseId: 'CS303', courseName: 'Computer Networks' },
    { courseId: 'CS304', courseName: 'Software Engineering' },
    { courseId: 'CS401', courseName: 'Artificial Intelligence' },
    { courseId: 'CS402', courseName: 'Machine Learning' },
    { courseId: 'CS403', courseName: 'Computer Vision' },
    { courseId: 'CS404', courseName: 'Deep Learning' },
    { courseId: 'CS405', courseName: 'NLP' },
    { courseId: 'MATH301', courseName: 'Numerical Analysis' },
    { courseId: 'ENG301', courseName: 'Technical Writing' },
];

// ─── Mock recommendation engine (frontend only) ───────────────────────────────
export const MOCK_RECOMMENDATIONS: RecommendationResult[] = [
    {
        block: AVAILABLE_BLOCKS[2], // CS_L3_B3
        matchScore: 92,
        reasons: [
            'Matches preferred instructor (Dr. Ahmed Hassan)',
            'Compact 3-day schedule (Sun, Mon, Tue)',
            'All classes start at or after 08:00',
            'No back-to-back lectures on the same day',
        ],
        breakdown: { similarity: 0.82, coverage: 1.00, compactness: 0.87, dayBonus: 1.00 },
    },
    {
        block: AVAILABLE_BLOCKS[0], // CS_L3_B1
        matchScore: 78,
        reasons: [
            'Covers all selected courses',
            'Balanced 4-day distribution',
            'Preferred instructor Dr. Tarek Saad available',
        ],
        breakdown: { similarity: 0.70, coverage: 1.00, compactness: 0.72, dayBonus: 0.90 },
    },
    {
        block: AVAILABLE_BLOCKS[1], // CS_L3_B2
        matchScore: 61,
        reasons: [
            'All selected courses covered',
            'Two courses share Thursday (slight overlap risk)',
        ],
        breakdown: { similarity: 0.55, coverage: 1.00, compactness: 0.63, dayBonus: 0.80 },
    },
];

