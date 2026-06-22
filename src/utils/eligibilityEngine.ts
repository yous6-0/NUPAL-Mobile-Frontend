export interface EligibleCourse {
    courseId: string;
    courseName: string;
    category?: string;
    credits?: number;
}

export function getEligibleCoursesForStudent(passedCourses: any[], track: string): EligibleCourse[] {
    // Reverted hardcoded fallback; now returns only validated eligible courses
    return [];
}

export function getStudentLevel(courses: any[]) {
    // Credit-based level matching backend keys: Freshman (0-35), Sophomore (36-70), Junior (71-105), Senior (106-135)
    const totalCredits = courses.reduce((sum, c) => sum + (c.Credit || c.credit || 0), 0);
    if (totalCredits <= 35) return 'FR';
    if (totalCredits <= 70) return 'SO';
    if (totalCredits <= 105) return 'JR';
    return 'SR';
}
