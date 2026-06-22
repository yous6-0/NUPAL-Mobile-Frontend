import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { CourseSession, DayOfWeek } from '../../types/scheduling';
import { CourseBlock } from './CourseBlock';
import { useTheme } from '../../contexts/ThemeContext';

const DAYS: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
const SHORT_DAY: Record<DayOfWeek, string> = {
    Sunday: 'Sun', Monday: 'Mon', Tuesday: 'Tue',
    Wednesday: 'Wed', Thursday: 'Thu', Friday: 'Fri', Saturday: 'Sat',
};

interface Props {
    courses: CourseSession[];
    onCoursePress?: (course: CourseSession) => void;
}

/** Mobile-friendly timeline: swipeable day tabs + vertical list */
export const ScheduleTimeline = React.memo(({ courses, onCoursePress }: Props) => {
    const { colors, isDark } = useTheme();

    // Only show days that actually have courses
    const activeDays = useMemo(() => {
        const set = new Set(courses.map(c => c.day));
        return DAYS.filter(d => set.has(d));
    }, [courses]);

    const [selectedDay, setSelectedDay] = useState<DayOfWeek>(activeDays[0] ?? 'Sunday');

    const dayCourses = useMemo(
        () =>
            courses
                .filter(c => c.day === selectedDay)
                .sort((a, b) => a.start.localeCompare(b.start)),
        [courses, selectedDay]
    );

    return (
        <View style={{ flex: 1 }}>
            {/* Day tabs */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabsContainer}
            >
                {activeDays.map(day => {
                    const active = day === selectedDay;
                    return (
                        <TouchableOpacity
                            key={day}
                            onPress={() => setSelectedDay(day)}
                            style={[
                                styles.tab,
                                { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border },
                            ]}
                        >
                            <Text style={[styles.tabText, { color: active ? '#fff' : colors.muted }]}>
                                {SHORT_DAY[day]}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            {/* Timeline */}
            <ScrollView style={styles.timeline} showsVerticalScrollIndicator={false}>
                {dayCourses.length === 0 ? (
                    <View style={styles.emptyDay}>
                        <Text style={[styles.emptyText, { color: colors.muted }]}>No classes on {selectedDay}</Text>
                    </View>
                ) : (
                    dayCourses.map((course, idx) => (
                        <View key={`${course.courseId}-${idx}`} style={styles.timelineRow}>
                            {/* Time column */}
                            <View style={styles.timeColumn}>
                                <Text style={[styles.timeText, { color: colors.primary }]}>{course.start}</Text>
                                <View style={[styles.timeDot, { backgroundColor: course.color || colors.primary }]} />
                                <View style={[styles.timeLine, { backgroundColor: colors.border }]} />
                            </View>
                            {/* Course card */}
                            <View style={styles.courseColumn}>
                                <CourseBlock course={course} onPress={onCoursePress} />
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </View>
    );
});

const styles = StyleSheet.create({
    tabsContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        marginRight: 8,
    },
    tabText: {
        fontSize: 13,
        fontWeight: '700',
    },
    timeline: {
        flex: 1,
        paddingHorizontal: 16,
    },
    timelineRow: {
        flexDirection: 'row',
        marginBottom: 8,
        minHeight: 80,
    },
    timeColumn: {
        width: 52,
        alignItems: 'center',
        paddingTop: 6,
        marginRight: 12,
    },
    timeText: {
        fontSize: 11,
        fontWeight: '700',
        marginBottom: 4,
    },
    timeDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginBottom: 4,
    },
    timeLine: {
        flex: 1,
        width: 1,
    },
    courseColumn: {
        flex: 1,
    },
    emptyDay: {
        flex: 1,
        alignItems: 'center',
        marginTop: 60,
    },
    emptyText: {
        fontSize: 15,
        fontWeight: '500',
    },
});
