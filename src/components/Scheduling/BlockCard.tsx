import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
    ScrollView,
    Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, ChevronUp, Calendar, CreditCard } from 'lucide-react-native';
import { Block } from '../../types/scheduling';
import { useTheme } from '../../contexts/ThemeContext';
import { ScheduleGridView } from './ScheduleGridView';
import { CourseDetailModal } from './CourseDetailModal';
import { CourseSession } from '../../types/scheduling';

interface Props {
    block: Block;
}

export const BlockCard = React.memo(({ block }: Props) => {
    const { colors } = useTheme();
    const [expanded, setExpanded] = useState(false);
    const [showSchedule, setShowSchedule] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<CourseSession | null>(null);
    const insets = useSafeAreaInsets();
    const modalPaddingTop = Math.max(insets.top, Platform.OS === 'ios' ? 50 : 0);

    const uniqueDays = useMemo(
        () => [...new Set(block.courses.map(c => c.day))],
        [block.courses]
    );

    return (
        <>
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {/* Card header */}
                <View style={styles.cardHeader}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.blockId, { color: colors.primary }]}>{block.blockId}</Text>
                        <View style={styles.meta}>
                            <View style={styles.metaItem}>
                                <CreditCard size={13} color={colors.muted} />
                                <Text style={[styles.metaText, { color: colors.muted }]}>{block.totalCredits} credits</Text>
                            </View>
                            <View style={styles.metaItem}>
                                <Calendar size={13} color={colors.muted} />
                                <Text style={[styles.metaText, { color: colors.muted }]}>{uniqueDays.length} day{uniqueDays.length !== 1 ? 's' : ''}</Text>
                            </View>
                        </View>
                    </View>
                    <TouchableOpacity onPress={() => setExpanded(p => !p)} style={styles.expandBtn}>
                        {expanded
                            ? <ChevronUp size={18} color={colors.muted} />
                            : <ChevronDown size={18} color={colors.muted} />}
                    </TouchableOpacity>
                </View>

                {/* Days badges */}
                <View style={styles.dayBadges}>
                    {uniqueDays.map(d => (
                        <View key={d} style={[styles.dayBadge, { backgroundColor: colors.primary + '18' }]}>
                            <Text style={[styles.dayBadgeText, { color: colors.primary }]}>{d.slice(0, 3)}</Text>
                        </View>
                    ))}
                </View>

                {/* Expanded course list */}
                {expanded && (
                    <View style={[styles.courseList, { borderTopColor: colors.border }]}>
                        {block.courses.map((course, idx) => (
                            <View key={`${course.courseId}-${idx}`} style={styles.courseRow}>
                                <View style={[styles.colorDot, { backgroundColor: course.color || colors.primary }]} />
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.courseName, { color: colors.text }]}>{course.courseName}</Text>
                                    <Text style={[styles.courseDetail, { color: colors.muted }]}>
                                        {course.day}  •  {course.start}–{course.end}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* Action */}
                <TouchableOpacity
                    style={[styles.viewBtn, { backgroundColor: colors.primary }]}
                    onPress={() => setShowSchedule(true)}
                >
                    <Calendar size={15} color="#fff" />
                    <Text style={styles.viewBtnText}>View Schedule</Text>
                </TouchableOpacity>
            </View>

            {/* Schedule Preview Modal */}
            <Modal visible={showSchedule} animationType="slide" onRequestClose={() => setShowSchedule(false)}>
                <View style={[styles.modalContainer, { backgroundColor: colors.background, paddingTop: modalPaddingTop }]}>
                    <View style={[styles.modalHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>{block.blockId}</Text>
                        <TouchableOpacity
                            onPress={() => setShowSchedule(false)}
                            style={styles.closeBtn}
                            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                        >
                            <Text style={[styles.closeBtnText, { color: colors.primary }]}>Done</Text>
                        </TouchableOpacity>
                    </View>
                    <ScheduleGridView
                        courses={block.courses}
                        onCoursePress={(c) => setSelectedCourse(c)}
                    />
                </View>
                <CourseDetailModal
                    course={selectedCourse}
                    visible={!!selectedCourse}
                    onClose={() => setSelectedCourse(null)}
                />
            </Modal>
        </>
    );
});

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        borderWidth: 1,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 6,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    blockId: {
        fontSize: 16,
        fontWeight: '800',
        marginBottom: 4,
    },
    meta: {
        flexDirection: 'row',
        gap: 12,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 12,
        fontWeight: '500',
    },
    expandBtn: {
        padding: 4,
    },
    dayBadges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 14,
    },
    dayBadge: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 20,
    },
    dayBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    courseList: {
        borderTopWidth: 1,
        paddingTop: 12,
        marginBottom: 12,
        gap: 10,
    },
    courseRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    colorDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    courseName: {
        fontSize: 13,
        fontWeight: '600',
    },
    courseDetail: {
        fontSize: 11,
        marginTop: 1,
    },
    viewBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 11,
        borderRadius: 12,
    },
    viewBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#fff',
    },
    modalContainer: {
        flex: 1,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '800',
    },
    closeBtn: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        marginRight: -8, // offset padding
    },
    closeBtnText: {
        fontSize: 15,
        fontWeight: '600',
    },
});
