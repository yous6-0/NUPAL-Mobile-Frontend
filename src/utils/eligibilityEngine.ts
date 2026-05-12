import { TRACKS_DATA } from '../data/tracks';

export interface CourseDtoLight {
    CourseId: string;
    CourseName?: string;
    Grade?: string;
    Credit: number;
}

export interface EligibleCourseItem {
    courseId: string;
    courseName: string;
    category: string;
}

export function getEligibleCoursesForStudent(studentCourses: CourseDtoLight[], trackId: keyof typeof TRACKS_DATA = 'general'): EligibleCourseItem[] {
    const track = TRACKS_DATA[trackId];
    if (!track) return [];

    const passedIds = new Set(
        studentCourses
            .filter(c => c.Grade && c.Grade !== 'F' && c.Grade !== 'W' && c.Grade !== 'I')
            .map(c => c.CourseId.toUpperCase().replace(/\s+/g, ''))
    );

    const eligible: EligibleCourseItem[] = [];

    for (const node of track.nodes) {
        const nodeIdRaw = node.id.toUpperCase().replace(/\s+/g, '');
        // If already passed, skip
        if (passedIds.has(nodeIdRaw)) continue;

        // Skip placeholder/combined nodes like NSCI_COMBO
        if (nodeIdRaw === 'NSCI_COMBO') continue;

        // Find all incoming edges (prerequisites)
        const incomingEdges = track.edges.filter(e => e.target === node.id);
        
        let allPrereqsMet = true;
        for (const edge of incomingEdges) {
            const reqId = edge.source.toUpperCase().replace(/\s+/g, '');
            if (!passedIds.has(reqId)) {
                allPrereqsMet = false;
                break;
            }
        }

        if (allPrereqsMet) {
            // Label is generally "CSCI101\nCourse Name"
            const parts = node.label.split('\n');
            const name = parts.length > 1 ? parts.slice(1).join(' ').trim() : parts[0];

            eligible.push({
                courseId: node.id,
                courseName: name,
                category: node.category || 'Other'
            });
        }
    }

    // Sort alphabetically by name
    return eligible.sort((a, b) => a.courseName.localeCompare(b.courseName));
}

export function getStudentLevel(studentCourses: CourseDtoLight[]): 'JR' | 'SO' | 'SR' {
    const totalPassedCredits = studentCourses
        .filter(c => c.Grade && c.Grade !== 'F' && c.Grade !== 'W')
        .reduce((sum, c) => sum + c.Credit, 0);

    if (totalPassedCredits >= 90) return 'SR';
    if (totalPassedCredits >= 60) return 'JR';
    return 'SO'; // Default to Sophomore for anything under Junior
}
