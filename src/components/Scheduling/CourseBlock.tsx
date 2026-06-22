import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CourseSession } from '../../types/scheduling';

interface Props {
    course: CourseSession;
    onPress?: (course: CourseSession) => void;
}

export const CourseBlock = React.memo(({ course, onPress }: Props) => {
    const color = course.color || '#3b82f6';

    return (
        <TouchableOpacity
            style={[styles.block, { backgroundColor: color + '22', borderLeftColor: color }]}
            onPress={() => onPress?.(course)}
            activeOpacity={0.7}
        >
            <Text style={[styles.name, { color }]} numberOfLines={2}>{course.courseName}</Text>
            <Text style={[styles.instructor, { color: color + 'bb' }]} numberOfLines={1}>{course.instructor}</Text>
            <Text style={[styles.time, { color: color + 'bb' }]}>{course.start} – {course.end}</Text>
            {course.room ? <Text style={[styles.room, { color: color + '99' }]}>{course.room}</Text> : null}
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    block: {
        borderRadius: 8,
        borderLeftWidth: 3,
        padding: 8,
        marginBottom: 6,
        flex: 1,
    },
    name: {
        fontSize: 12,
        fontWeight: '700',
        lineHeight: 16,
        marginBottom: 2,
    },
    instructor: {
        fontSize: 10,
        fontWeight: '500',
        marginBottom: 1,
    },
    time: {
        fontSize: 10,
        fontWeight: '400',
    },
    room: {
        fontSize: 10,
        marginTop: 2,
        fontStyle: 'italic',
    },
});
