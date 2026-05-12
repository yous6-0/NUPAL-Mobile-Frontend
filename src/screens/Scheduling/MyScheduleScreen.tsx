import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarDays, List, Calendar as CalendarIcon, ShoppingCart } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { ScheduleListView } from '../../components/Scheduling/ScheduleListView';
import { ScheduleGridView } from '../../components/Scheduling/ScheduleGridView';
import { CourseDetailModal } from '../../components/Scheduling/CourseDetailModal';
import { MY_SCHEDULE_COURSES } from '../../data/schedulingData';
import { CourseSession } from '../../types/scheduling';

export default function MyScheduleScreen() {
    const { colors } = useTheme();
    const [selectedCourse, setSelectedCourse] = useState<CourseSession | null>(null);
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.sectionHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 }}>
                    <View style={[styles.iconBox, { backgroundColor: colors.primary + '18' }]}>
                        <ShoppingCart size={18} color={colors.primary} />
                    </View>
                    <View>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>My Schedule</Text>
                        <Text style={[styles.headerSub, { color: colors.muted }]}>{MY_SCHEDULE_COURSES.length} courses registered</Text>
                    </View>
                </View>

                {/* View Toggles */}
                <View style={[styles.toggleGroup, { borderColor: colors.border, backgroundColor: colors.background }]}>
                    <TouchableOpacity
                        style={[styles.toggleBtn, viewMode === 'list' && { backgroundColor: colors.primary }]}
                        onPress={() => setViewMode('list')}
                    >
                        <List size={16} color={viewMode === 'list' ? '#fff' : colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.toggleBtn, viewMode === 'grid' && { backgroundColor: colors.primary }]}
                        onPress={() => setViewMode('grid')}
                    >
                        <CalendarIcon size={16} color={viewMode === 'grid' ? '#fff' : colors.text} />
                    </TouchableOpacity>
                </View>
            </View>

            {viewMode === 'list' ? (
                <ScheduleListView courses={MY_SCHEDULE_COURSES} onCoursePress={setSelectedCourse} />
            ) : (
                <ScheduleGridView courses={MY_SCHEDULE_COURSES} onCoursePress={setSelectedCourse} />
            )}

            {/* Course detail modal */}
            <CourseDetailModal
                course={selectedCourse}
                visible={!!selectedCourse}
                onClose={() => setSelectedCourse(null)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        marginBottom: 4,
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    headerSub: {
        fontSize: 12,
        fontWeight: '400',
        marginTop: 1,
    },
    toggleGroup: {
        flexDirection: 'row',
        borderRadius: 6,
        borderWidth: 1,
        overflow: 'hidden',
    },
    toggleBtn: {
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
});
