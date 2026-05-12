import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { CourseSession } from '../../types/scheduling';

interface Props {
    courses: CourseSession[];
    onCoursePress?: (course: CourseSession) => void;
}

export const ScheduleListView: React.FC<Props> = ({ courses, onCoursePress }) => {
    const { colors } = useTheme();

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {courses.map((course, idx) => {
                const color = course.color || colors.primary;
                const hasSchedule = course.day && course.start && course.end;

                // Format time: 10:30 to 10:30 AM
                const formatTime = (time24?: string) => {
                    if (!time24) return '';
                    const [h, m] = time24.split(':').map(Number);
                    const ampm = h >= 12 ? 'PM' : 'AM';
                    const h12 = h % 12 || 12;
                    return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
                };

                return (
                    <TouchableOpacity
                        key={`${course.courseId}-${idx}`}
                        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
                        onPress={() => onCoursePress?.(course)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.leftBorder, { backgroundColor: color }]} />

                        <View style={styles.cardContent}>
                            <Text style={[styles.title, { color: '#0284c7' }]}>
                                {course.courseId}: {course.courseName}
                            </Text>

                            {course.status && (
                                <View style={styles.badgeContainer}>
                                    <View style={[styles.badge, { backgroundColor: '#dcfce7' }]}>
                                        <Text style={[styles.badgeText, { color: '#166534' }]}>{course.status}</Text>
                                    </View>
                                </View>
                            )}

                            <Text style={[styles.detailText, { color: colors.text }]}>
                                Section: {course.section || 'N/A'} | Session: {course.session || 'N/A'} | Subtype: {course.subtype || 'N/A'}
                            </Text>

                            <Text style={[styles.detailText, { color: colors.text }]}>
                                Type: {course.type || 'N/A'} | Duration: {course.duration || 'N/A'}
                            </Text>

                            <Text style={[styles.detailText, { color: colors.text }]}>
                                Credits: {course.credits?.toFixed(2) || 'N/A'} | Credit Type: {course.creditType || 'N/A'}
                            </Text>

                            <Text style={[styles.detailText, styles.scheduleText, { color: colors.text }]}>
                                {hasSchedule
                                    ? `${formatTime(course.start)} - ${formatTime(course.end)} ${course.day}`
                                    : 'No schedule'}
                            </Text>

                            <Text style={[styles.detailText, { color: colors.text }]}>
                                Instructor: {course.instructor || 'Staff'}
                            </Text>
                        </View>
                    </TouchableOpacity>
                );
            })}
            <View style={{ height: 40 }} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 16,
        gap: 16,
    },
    card: {
        flexDirection: 'row',
        borderRadius: 8,
        borderWidth: 1,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    leftBorder: {
        width: 6,
    },
    cardContent: {
        flex: 1,
        padding: 14,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 8,
    },
    badgeContainer: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    detailText: {
        fontSize: 13,
        marginBottom: 4,
        lineHeight: 18,
    },
    scheduleText: {
        marginTop: 4,
    },
});
