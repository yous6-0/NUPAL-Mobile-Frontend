import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ShoppingCart,
    List,
    Calendar as CalendarIcon,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    RefreshCw,
    Send,
    X,
    CalendarDays,
} from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../auth/AuthContext';
import { useMySchedule } from '../../hooks/useMySchedule';
import { ScheduleListView } from '../../components/Scheduling/ScheduleListView';
import { ScheduleGridView } from '../../components/Scheduling/ScheduleGridView';
import { CourseDetailModal } from '../../components/Scheduling/CourseDetailModal';
import { schedulingApi } from '../../services/api/schedulingApi';
import { saveViewMode, loadViewMode, markRegSeen, hasSeenReg } from '../../utils/schedulePrefs';
import { CourseSession } from '../../types/scheduling';

// ── Status Banner ─────────────────────────────────────────────────────────────

type BannerVariant = 'pending' | 'approved' | 'rejected';

interface StatusBannerProps {
    variant: BannerVariant;
    adminNote?: string;
    onDismiss?: () => void;
}

function StatusBanner({ variant, adminNote, onDismiss }: StatusBannerProps) {
    const { colors } = useTheme();

    const config = {
        pending: {
            bg: '#fffbeb',
            border: '#fde68a',
            text: '#92400e',
            icon: <Clock size={20} color="#d97706" />,
            title: 'Pending Approval',
            subtitle: 'Your schedule is awaiting administrative review.',
            dismissible: false,
        },
        approved: {
            bg: '#f0fdf4',
            border: '#bbf7d0',
            text: '#14532d',
            icon: <CheckCircle2 size={20} color="#16a34a" />,
            title: 'Schedule Approved',
            subtitle: adminNote ? `Note: ${adminNote}` : 'Your schedule has been approved!',
            dismissible: true,
        },
        rejected: {
            bg: '#fff1f2',
            border: '#fecdd3',
            text: '#881337',
            icon: <XCircle size={20} color="#e11d48" />,
            title: 'Schedule Rejected',
            subtitle: adminNote || 'No reason provided. Please resubmit.',
            dismissible: true,
        },
    }[variant];

    return (
        <View style={[styles.banner, { backgroundColor: config.bg, borderColor: config.border }]}>
            <View style={styles.bannerIcon}>{config.icon}</View>
            <View style={{ flex: 1 }}>
                <Text style={[styles.bannerTitle, { color: config.text }]}>{config.title}</Text>
                <Text style={[styles.bannerSub, { color: config.text }]} numberOfLines={3}>
                    {config.subtitle}
                </Text>
            </View>
            {config.dismissible && onDismiss && (
                <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <X size={16} color={config.text} />
                </TouchableOpacity>
            )}
        </View>
    );
}

// ── Empty State ───────────────────────────────────────────────────────────────

function EmptyState() {
    const { colors } = useTheme();
    return (
        <View style={styles.emptyContainer}>
            <CalendarDays size={64} color={colors.muted} strokeWidth={1.5} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Schedule Yet</Text>
            <Text style={[styles.emptySub, { color: colors.muted }]}>
                Use the Schedule Assistant to get AI-powered recommendations and register a block.
            </Text>
        </View>
    );
}

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function MyScheduleScreen() {
    const { colors } = useTheme();
    const { user } = useAuth();

    const { loading, error, activeRegistration, latestRegistration, refetch } = useMySchedule();

    const [selectedCourse, setSelectedCourse] = useState<CourseSession | null>(null);
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [submitting, setSubmitting] = useState(false);
    const [bannerDismissed, setBannerDismissed] = useState(false);

    // Restore persisted view mode on mount
    useEffect(() => {
        loadViewMode().then(saved => { if (saved) setViewMode(saved); });
    }, []);

    const handleViewMode = useCallback((mode: 'list' | 'grid') => {
        setViewMode(mode);
        saveViewMode(mode);
    }, []);

    // One-time banner logic: only show Approved/Rejected banner once per registration+status
    const [showOneTimeBanner, setShowOneTimeBanner] = useState(false);
    useEffect(() => {
        if (!latestRegistration) return;
        const { status } = latestRegistration;
        if (status !== 'Approved' && status !== 'Rejected') return;
        const regId = latestRegistration.id || latestRegistration._id || latestRegistration.registrationId;
        if (!regId) return;

        hasSeenReg(regId, status).then(seen => {
            if (!seen) {
                setShowOneTimeBanner(true);
                markRegSeen(regId, status);
            }
        });
    }, [latestRegistration]);

    const handleDismissBanner = () => {
        setBannerDismissed(true);
        setShowOneTimeBanner(false);
    };

    // Derive display data
    const selectedBlock = activeRegistration?.selectedBlock;
    const courses: CourseSession[] = (selectedBlock?.courses || []).map((c: any) => ({
        courseId: c.courseId || c.CourseId || '',
        courseName: c.courseName || c.CourseName || c.course_name || '',
        instructor: c.instructor || c.Instructor || 'TBA',
        day: (c.day || c.Day || '') as CourseSession['day'],
        start: c.startTime || c.start_time || c.start || c.Start || '',
        end: c.endTime || c.end_time || c.end || c.End || '',
        room: c.room || c.Room,
        section: c.section || c.Section,
        subtype: c.subtype || c.Subtype,
        color: c.color || c.Color,
    }));

    const blockId = selectedBlock?.blockId || activeRegistration?.blockId || '';
    const semester = selectedBlock?.semester || activeRegistration?.semester || '';
    const isPending = latestRegistration?.status === 'Pending';
    const isApproved = latestRegistration?.status === 'Approved';
    const isRejected = latestRegistration?.status === 'Rejected' && !activeRegistration;

    // Show submit button when student has no active/pending registration
    const canSubmit = !activeRegistration && !isPending && !!user;

    const handleSubmit = async () => {
        if (!user) return;
        setSubmitting(true);
        try {
            await schedulingApi.registerSchedule({
                studentId: user.id || (user as any).account?.id || '',
                studentName: user.name || '',
                studentEmail: user.email || '',
                selectedBlock: {
                    blockId: 'Manual-Selection',
                    semester: semester || 'Current Semester',
                    totalCredits: 0,
                    courses: [],
                },
                isFromRecommendation: false,
                isFromRl: false,
                isModified: false,
            });
            Alert.alert('Submitted', 'Your schedule has been submitted for approval.');
            refetch();
        } catch (e: any) {
            Alert.alert('Error', e?.message || 'Failed to submit. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.sectionHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 }}>
                    <View style={[styles.iconBox, { backgroundColor: colors.primary + '18' }]}>
                        <ShoppingCart size={18} color={colors.primary} />
                    </View>
                    <View>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>My Schedule</Text>
                        <Text style={[styles.headerSub, { color: colors.muted }]}>
                            {loading
                                ? 'Loading…'
                                : blockId
                                    ? `${blockId}${semester ? ` · ${semester}` : ''}`
                                    : `${courses.length} course${courses.length !== 1 ? 's' : ''} registered`}
                        </Text>
                    </View>
                </View>

                {/* View Toggles */}
                <View style={[styles.toggleGroup, { borderColor: colors.border, backgroundColor: colors.background }]}>
                    <TouchableOpacity
                        style={[styles.toggleBtn, viewMode === 'list' && { backgroundColor: colors.primary }]}
                        onPress={() => handleViewMode('list')}
                    >
                        <List size={16} color={viewMode === 'list' ? '#fff' : colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.toggleBtn, viewMode === 'grid' && { backgroundColor: colors.primary }]}
                        onPress={() => handleViewMode('grid')}
                    >
                        <CalendarIcon size={16} color={viewMode === 'grid' ? '#fff' : colors.text} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Body */}
            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={[styles.loadingText, { color: colors.muted }]}>Loading your schedule…</Text>
                </View>
            ) : error ? (
                <View style={styles.center}>
                    <AlertCircle size={36} color="#ef4444" />
                    <Text style={[styles.errorText, { color: colors.text }]}>Could not load schedule</Text>
                    <TouchableOpacity style={[styles.retryBtn, { backgroundColor: colors.primary }]} onPress={refetch}>
                        <RefreshCw size={16} color="#fff" />
                        <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
                    {/* Status Banners */}
                    <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 8 }}>
                        {isPending && (
                            <StatusBanner variant="pending" />
                        )}
                        {showOneTimeBanner && !bannerDismissed && latestRegistration?.status === 'Approved' && (
                            <StatusBanner
                                variant="approved"
                                adminNote={latestRegistration.adminNote}
                                onDismiss={handleDismissBanner}
                            />
                        )}
                        {(showOneTimeBanner && !bannerDismissed && isRejected) && (
                            <StatusBanner
                                variant="rejected"
                                adminNote={latestRegistration?.adminNote}
                                onDismiss={handleDismissBanner}
                            />
                        )}
                        {/* Always show rejected if not dismissed for easier re-read */}
                        {isRejected && !showOneTimeBanner && !bannerDismissed && (
                            <StatusBanner
                                variant="rejected"
                                adminNote={latestRegistration?.adminNote}
                            />
                        )}
                    </View>

                    {/* Submit for Approval button */}
                    {canSubmit && (
                        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
                            <TouchableOpacity
                                style={[styles.submitBtn, { backgroundColor: colors.primary }]}
                                onPress={handleSubmit}
                                disabled={submitting}
                            >
                                {submitting
                                    ? <ActivityIndicator size="small" color="#fff" />
                                    : <Send size={16} color="#fff" />}
                                <Text style={styles.submitBtnText}>Submit for Approval</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Course List / Grid / Empty */}
                    {courses.length === 0 ? (
                        <EmptyState />
                    ) : viewMode === 'list' ? (
                        <ScheduleListView courses={courses} onCoursePress={setSelectedCourse} />
                    ) : (
                        <ScheduleGridView courses={courses} onCoursePress={setSelectedCourse} />
                    )}
                </ScrollView>
            )}

            {/* Course Detail Modal */}
            <CourseDetailModal
                course={selectedCourse}
                visible={!!selectedCourse}
                onClose={() => setSelectedCourse(null)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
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
    headerTitle: { fontSize: 15, fontWeight: '700' },
    headerSub: { fontSize: 12, fontWeight: '400', marginTop: 1 },
    toggleGroup: {
        flexDirection: 'row',
        borderRadius: 6,
        borderWidth: 1,
        overflow: 'hidden',
    },
    toggleBtn: { paddingHorizontal: 12, paddingVertical: 8 },

    // Status banner
    banner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
    },
    bannerIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    bannerTitle: { fontSize: 13, fontWeight: '700', marginBottom: 2 },
    bannerSub: { fontSize: 12, fontWeight: '400', lineHeight: 17 },

    // Submit button
    submitBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 13,
        borderRadius: 14,
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    submitBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

    // Loading / error / empty
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
    loadingText: { fontSize: 14, fontWeight: '500', marginTop: 8 },
    errorText: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
    retryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10,
        marginTop: 4,
    },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12 },
    emptyTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
    emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 21 },
});
