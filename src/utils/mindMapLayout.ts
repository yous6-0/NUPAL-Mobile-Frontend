
// Basic types for the Mind Map
export interface NodeData {
    id: string;
    label: string;
    level: number;
    collapsed: boolean;
    category?: string;
    isPersonal?: boolean;
    status?: 'completed' | 'in-progress' | 'planned';
    grade?: string;
    gpa?: string;
}

export interface NodePosition {
    x: number;
    y: number;
}

export interface MapNode {
    id: string;
    data: NodeData;
    position: NodePosition;
    hidden?: boolean;
}

export interface MapEdge {
    id: string;
    source: string;
    target: string;
    color?: string;
    hidden?: boolean;
}

export const calculatePersonalLayout = (
    studentData: any,
    collapsedIds: Set<string>
): { nodes: MapNode[]; edges: MapEdge[]; bounds: { width: number; height: number } } => {
    const nodes: MapNode[] = [];
    const edges: MapEdge[] = [];

    if (!studentData) return { nodes, edges, bounds: { width: 0, height: 0 } };

    // Configuration Constants
    const START_X = 50;
    const START_Y = 300; // Center visually
    const HORIZONTAL_GAP = 300; // Space between levels
    const SEMESTER_VERTICAL_GAP_COLLAPSED = 80;

    // 1. Create Root Node (Student)
    const rootId = 'root';
    const firstName = studentData.Account?.Name?.split(' ')[0] || 'My';

    nodes.push({
        id: rootId,
        position: { x: START_X, y: START_Y },
        data: {
            id: rootId,
            label: `${firstName}'s Map`,
            level: 0,
            collapsed: collapsedIds.has(rootId),
            isPersonal: true
        }
    });

    const isRootCollapsed = collapsedIds.has(rootId);
    const semesters = studentData.Education?.Semesters || [];

    // Simple approach: Start from top and flow down
    let currentY = 100;

    semesters.forEach((semester: any, semIdx: number) => {
        const semId = `sem-${semIdx}`;
        const semCourses = semester.Courses || [];
        const isSemCollapsed = collapsedIds.has(semId);

        // Position Semester Node
        const semX = START_X + HORIZONTAL_GAP;

        const courseHeight = 60; // Height per course node
        const detailHeight = 40; // Height per detail node (Grade/GPA)
        const nodeSpacing = 20;

        let neededSemHeight = 0;
        if (isSemCollapsed) {
            neededSemHeight = SEMESTER_VERTICAL_GAP_COLLAPSED;
        } else {
            semCourses.forEach((course: any, courseIdx: number) => {
                const courseId = `course-${semIdx}-${courseIdx}`;
                const isCourseCollapsed = collapsedIds.has(courseId);
                if (isCourseCollapsed) {
                    neededSemHeight += courseHeight + nodeSpacing;
                } else {
                    neededSemHeight += (courseHeight + (detailHeight * 2) + (nodeSpacing * 3));
                }
            });
            neededSemHeight = Math.max(SEMESTER_VERTICAL_GAP_COLLAPSED, neededSemHeight);
        }


        const semY = currentY + (neededSemHeight / 2);

        // ALWAYS add semester nodes (regardless of root collapse state) for proper viewport
        nodes.push({
            id: semId,
            position: { x: semX, y: semY },
            data: {
                id: semId,
                label: semester.Term || `Sem ${semIdx + 1}`,
                level: 1,
                collapsed: isSemCollapsed,
                isPersonal: true
            },
            hidden: isRootCollapsed  // Hide semester if root is collapsed
        });

        edges.push({
            id: `e-${rootId}-${semId}`,
            source: rootId,
            target: semId,
            color: '#4F46E5'
        });


        // ALWAYS process courses (regardless of semester collapse state) for proper viewport
        if (!isRootCollapsed) {
            let runningY = currentY + nodeSpacing;

            semCourses.forEach((course: any, courseIdx: number) => {
                const courseId = `course-${semIdx}-${courseIdx}`;
                const isCourseCollapsed = collapsedIds.has(courseId);
                const courseX = semX + HORIZONTAL_GAP;

                // Calculate height this course block takes
                const courseBlockHeight = isCourseCollapsed
                    ? courseHeight
                    : (courseHeight + (detailHeight * 2) + (nodeSpacing * 2));

                const courseY = runningY + (courseBlockHeight / 2);

                nodes.push({
                    id: courseId,
                    position: { x: courseX, y: courseY },
                    data: {
                        id: courseId,
                        label: course.CourseName,
                        level: 2,
                        collapsed: isCourseCollapsed,
                        isPersonal: true
                    },
                    hidden: isRootCollapsed || isSemCollapsed  // Hide course if parent is collapsed
                });

                edges.push({
                    id: `e-${semId}-${courseId}`,
                    source: semId,
                    target: courseId,
                    color: '#818CF8'
                });

                // ALWAYS add Details (Level 3) for proper viewport
                const detailX = courseX + HORIZONTAL_GAP;

                const gradeId = `${courseId}-grade`;
                const gpaId = `${courseId}-gpa`;

                // Grade Node
                nodes.push({
                    id: gradeId,
                    position: { x: detailX, y: courseY - (detailHeight / 2) - 5 },
                    data: {
                        id: gradeId,
                        label: `Grade: ${course.Grade || 'N/A'}`,
                        level: 3,
                        collapsed: false,
                        isPersonal: true
                    },
                    hidden: isRootCollapsed || isSemCollapsed || isCourseCollapsed
                });

                // GPA Node
                nodes.push({
                    id: gpaId,
                    position: { x: detailX, y: courseY + (detailHeight / 2) + 5 },
                    data: {
                        id: gpaId,
                        label: `GPA: ${course.Gpa || '0.0'}`,
                        level: 3,
                        collapsed: false,
                        isPersonal: true
                    },
                    hidden: isRootCollapsed || isSemCollapsed || isCourseCollapsed
                });

                edges.push({
                    id: `e-${courseId}-${gradeId}`,
                    source: courseId,
                    target: gradeId,
                    color: '#94A3B8'
                });
                edges.push({
                    id: `e-${courseId}-${gpaId}`,
                    source: courseId,
                    target: gpaId,
                    color: '#94A3B8'
                });

                runningY += courseBlockHeight + nodeSpacing;
            });
        }

        currentY += neededSemHeight + 40; // Add padding between semesters
    });

    // Find bounds for scroll/zoom container
    let maxX = 0;
    let maxY = 0;
    nodes.forEach(node => {
        maxX = Math.max(maxX, node.position.x + 200);
        maxY = Math.max(maxY, node.position.y + 100);
    });

    return {
        nodes,
        edges,
        bounds: {
            width: Math.max(maxX, 1200),
            height: Math.max(maxY, 1200)
        }
    };
};

/**
 * Generates the layout for a Specialization Track (Matrix Structure)
 * Uses the pre-calculated positions but normalizes them to start at (0,0)
 */
export const calculateTrackLayout = (
    trackData: any
): { nodes: MapNode[]; edges: MapEdge[]; bounds: { width: number; height: number } } => {
    const nodes: MapNode[] = [];
    const edges: MapEdge[] = [];

    if (!trackData) return { nodes, edges, bounds: { width: 0, height: 0 } };

    // 1. Calculate Bounds to normalize positions
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    const rawNodes = trackData.nodes || [];

    if (rawNodes.length === 0) {
        return { nodes: [], edges: [], bounds: { width: 1200, height: 1200 } };
    }


    // First pass: Find bounds
    rawNodes.forEach((node: any) => {
        // Priority: Explicit Position -> Grid Position
        let x = 0, y = 0;

        if (node.position) {
            x = node.position.x;
            y = node.position.y;
        } else if (node.gridPos) {
            x = node.gridPos.col * 400;
            y = node.gridPos.row * 200;
        }

        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
    });

    // Add padding to bounds
    const PADDING = 100;

    // 2. Generate Normalized Nodes
    rawNodes.forEach((node: any) => {
        let x = 0, y = 0;
        if (node.position) {
            x = node.position.x;
            y = node.position.y;
        } else if (node.gridPos) {
            x = node.gridPos.col * 400;
            y = node.gridPos.row * 200;
        }

        nodes.push({
            id: node.id,
            position: {
                x: x - minX + PADDING,
                y: y - minY + PADDING
            },
            data: {
                id: node.id,
                label: node.label,
                level: 2,
                collapsed: false,
                category: node.category,
                isPersonal: false
            }
        });
    });

    // 3. Generate Edges
    const rawEdges = trackData.edges || [];
    rawEdges.forEach((edge: any) => {
        edges.push({
            id: edge.id || `e-${edge.source}-${edge.target}`,
            source: edge.source,
            target: edge.target,
            color: edge.data?.color || '#94a3b8'
        });
    });

    return {
        nodes,
        edges,
        bounds: {
            width: (maxX - minX) + (PADDING * 2),
            height: (maxY - minY) + (PADDING * 2)
        }
    };
};
