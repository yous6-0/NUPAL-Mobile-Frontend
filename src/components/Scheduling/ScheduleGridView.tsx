import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { CourseSession, DayOfWeek } from '../../types/scheduling';

interface Props {
    courses: CourseSession[];
    onCoursePress?: (course: CourseSession) => void;
}

const DAYS: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7 to 21 (7 AM to 9 PM)

const ROW_HEIGHT = 50; // increased row height for readability
const COL_WIDTH = 120; // wider columns for more text
const TIME_COL_WIDTH = 60;
const HEADER_HEIGHT = 45;

export const ScheduleGridView: React.FC<Props> = ({ courses, onCoursePress }) => {
    const { colors } = useTheme();

    const formatHour = (hour24: number) => {
        const ampm = hour24 >= 12 ? 'PM' : 'AM';
        const h12 = hour24 % 12 || 12;
        return `${h12}:00 ${ampm}`;
    };

    const getBlockStyle = (course: CourseSession) => {
        if (!course.day || !course.start || !course.end) return null;

        const dayIndex = DAYS.indexOf(course.day);
        if (dayIndex === -1) return null;

        const [startH, startM] = course.start.split(':').map(Number);
        const [endH, endM] = course.end.split(':').map(Number);

        // Map to grid coordinates
        // Grid starts at 7:00 (hour 7)
        const top = HEADER_HEIGHT + (startH - 7) * ROW_HEIGHT + (startM / 60) * ROW_HEIGHT;
        const durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);
        const height = (durationMinutes / 60) * ROW_HEIGHT;
        const left = TIME_COL_WIDTH + dayIndex * COL_WIDTH;

        return {
            position: 'absolute' as const,
            top,
            left,
            width: COL_WIDTH - 4, // slight padding
            height: height - 4,
            backgroundColor: course.color || colors.primary,
        };
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={{ flex: 1 }}>
                <ScrollView showsVerticalScrollIndicator={true} style={{ flex: 1 }}>
                    <View style={styles.gridWrapper}>
                        {/* Header Row */}
                        <View style={[styles.headerRow, { backgroundColor: '#f8fafc', borderBottomColor: colors.border }]}>
                            <View style={[styles.timeHeaderCell, { borderRightColor: colors.border }]} />
                            {DAYS.map(day => (
                                <View key={day} style={[styles.dayHeaderCell, { borderRightColor: colors.border }]}>
                                    <Text style={[styles.dayHeaderText, { color: '#64748b' }]}>{day.slice(0, 4)}.</Text>
                                </View>
                            ))}
                        </View>

                        {/* Grid Body */}
                        <View style={styles.body}>
                            {/* Lines and Times */}
                            {HOURS.map(hour => (
                                <View key={hour} style={[styles.row, { height: ROW_HEIGHT, borderBottomColor: '#f1f5f9' }]}>
                                    <View style={[styles.timeCell, { width: TIME_COL_WIDTH, borderRightColor: colors.border }]}>
                                        <Text style={[styles.timeText, { color: '#64748b' }]}>{formatHour(hour)}</Text>
                                    </View>
                                    {DAYS.map(day => (
                                        <View key={`${day}-${hour}`} style={[styles.gridCell, { width: COL_WIDTH, borderRightColor: '#f1f5f9' }]} />
                                    ))}
                                </View>
                            ))}

                            {/* Blocks Overlay */}
                            {courses.map((course, idx) => {
                                const style = getBlockStyle(course);
                                if (!style) return null;

                                const color = course.color || '#10b981';
                                const bgColor = color.length === 7 ? color + '26' : color; // 15% opacity

                                return (
                                    <TouchableOpacity
                                        key={`${course.courseId}-${idx}`}
                                        style={[styles.courseBlock, style, { backgroundColor: bgColor, borderLeftColor: color, borderLeftWidth: 3 }]}
                                        onPress={() => onCoursePress?.(course)}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={[styles.blockText, { color: color }]} numberOfLines={2}>
                                            {course.courseName || course.courseId}
                                        </Text>
                                        <Text style={[styles.blockTextTime, { color: color, opacity: 0.8 }]} numberOfLines={1}>
                                            {course.start} - {course.end}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                </ScrollView>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff', // pure white background for grid
    },
    gridWrapper: {
        paddingBottom: 40,
        paddingRight: 20,
        backgroundColor: '#ffffff',
    },
    headerRow: {
        flexDirection: 'row',
        height: HEADER_HEIGHT,
        borderBottomWidth: 1,
    },
    timeHeaderCell: {
        width: TIME_COL_WIDTH,
        borderRightWidth: 1,
    },
    dayHeaderCell: {
        width: COL_WIDTH,
        justifyContent: 'center',
        paddingHorizontal: 6,
        borderRightWidth: 1,
    },
    dayHeaderText: {
        fontSize: 13,
        fontWeight: '500',
    },
    body: {
        flexDirection: 'column',
    },
    row: {
        flexDirection: 'row',
        borderBottomWidth: 1,
    },
    timeCell: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
        borderRightWidth: 1,
    },
    timeText: {
        fontSize: 11,
        fontWeight: '500',
    },
    gridCell: {
        borderRightWidth: 1,
    },
    courseBlock: {
        marginLeft: 2,
        marginTop: 2,
        borderRadius: 4,
        padding: 6,
        overflow: 'hidden',
    },
    blockText: {
        fontSize: 11,
        fontWeight: '700',
        lineHeight: 14,
        marginBottom: 2,
    },
    blockTextTime: {
        fontSize: 9,
        fontWeight: '600',
    },
});
