import React from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { X, Clock, User, MapPin, BookOpen } from 'lucide-react-native';
import { CourseSession } from '../../types/scheduling';
import { useTheme } from '../../contexts/ThemeContext';

interface Props {
    course: CourseSession | null;
    visible: boolean;
    onClose: () => void;
}

export const CourseDetailModal = ({ course, visible, onClose }: Props) => {
    const { colors } = useTheme();
    if (!course) return null;
    const color = course.color || '#3b82f6';

    const rows: { icon: React.FC<any>; label: string; value: string }[] = [
        { icon: BookOpen, label: 'Course ID', value: course.courseId },
        { icon: User, label: 'Instructor', value: course.instructor },
        { icon: Clock, label: 'Time', value: `${course.day}  •  ${course.start} – ${course.end}` },
    ];
    if (course.room) {
        rows.push({ icon: MapPin, label: 'Room', value: course.room });
    }

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
            <View style={[styles.sheet, { backgroundColor: colors.card }]}>
                {/* Handle */}
                <View style={[styles.handle, { backgroundColor: colors.border }]} />

                {/* Header */}
                <View style={[styles.header, { borderLeftColor: color }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.courseName, { color: colors.text }]}>{course.courseName}</Text>
                    </View>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                        <X size={20} color={colors.muted} />
                    </TouchableOpacity>
                </View>

                {/* Detail rows */}
                {rows.map(({ icon: Icon, label, value }) => (
                    <View key={label} style={styles.row}>
                        <View style={[styles.iconBox, { backgroundColor: color + '18' }]}>
                            <Icon size={16} color={color} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.rowLabel, { color: colors.muted }]}>{label}</Text>
                            <Text style={[styles.rowValue, { color: colors.text }]}>{value}</Text>
                        </View>
                    </View>
                ))}
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    sheet: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        paddingBottom: 36,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 8,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderLeftWidth: 4,
        paddingLeft: 12,
        marginBottom: 24,
    },
    courseName: {
        fontSize: 20,
        fontWeight: '800',
        lineHeight: 26,
    },
    closeBtn: {
        padding: 4,
        marginLeft: 8,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rowLabel: {
        fontSize: 11,
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    rowValue: {
        fontSize: 14,
        fontWeight: '600',
    },
});
