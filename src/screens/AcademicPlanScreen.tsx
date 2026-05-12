import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, CheckCircle, Circle, Clock } from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { SemesterDto, CourseDto } from '../services/api/types/student.types';

interface SectionProps {
    title: string;
    subtitle?: string;
    courses: CourseDto[];
    completedCredits: number;
    totalCredits: number;
}

const Section = ({ title, subtitle, courses, completedCredits, totalCredits }: SectionProps) => {
    const { colors } = useTheme();

    // Helper function to get color based on grade
    const getGradeColor = (grade?: string): { bg: string; text: string; border: string } => {
        if (!grade) return { bg: colors.background, text: colors.text, border: colors.border };

        const gradeUpper = grade.toUpperCase();
        if (gradeUpper === 'A+' || gradeUpper === 'A') {
            return { bg: '#D1FAE5', text: '#065F46', border: '#10B981' };
        } else if (gradeUpper === 'A-' || gradeUpper === 'B+' || gradeUpper === 'B') {
            return { bg: '#DBEAFE', text: '#1E40AF', border: '#3B82F6' };
        } else if (gradeUpper === 'B-' || gradeUpper === 'C+' || gradeUpper === 'C') {
            return { bg: '#FEF3C7', text: '#92400E', border: '#F59E0B' };
        } else if (gradeUpper === 'C-' || gradeUpper === 'D' || gradeUpper === 'F') {
            return { bg: '#FEE2E2', text: '#991B1B', border: '#EF4444' };
        }
        return { bg: colors.background, text: colors.text, border: colors.border };
    };

    return (
        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
            {subtitle && (
                <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>{subtitle}</Text>
            )}

            <ScrollView style={{ maxHeight: 350 }} showsVerticalScrollIndicator={false}>
                {courses.map((course, index) => {
                    const isCompleted = !!course.Grade;
                    const gradeColors = getGradeColor(course.Grade);
                    return (
                        <View
                            key={index}
                            style={[
                                styles.subjectPill,
                                {
                                    backgroundColor: gradeColors.bg,
                                    borderColor: isCompleted ? gradeColors.border : colors.border,
                                    borderWidth: 1,
                                },
                            ]}
                        >
                            <View style={styles.courseHeader}>
                                <Text
                                    style={[
                                        styles.courseName,
                                        { color: gradeColors.text },
                                    ]}
                                    numberOfLines={2}
                                >
                                    {course.CourseName}
                                </Text>
                                <View style={styles.courseIcons}>
                                    <View style={[styles.creditBadge, { backgroundColor: isCompleted ? gradeColors.border : colors.border }]}>
                                        <Text style={[styles.creditText, { color: '#FFFFFF' }]}>
                                            {course.Credit} CR
                                        </Text>
                                    </View>
                                    {isCompleted ? (
                                        <CheckCircle size={16} color={gradeColors.border} />
                                    ) : (
                                        <Circle size={16} color={colors.muted} />
                                    )}
                                </View>
                            </View>
                            <View style={styles.courseFooter}>
                                <Text style={{ fontSize: 10, color: gradeColors.text }}>
                                    {course.CourseId}
                                </Text>
                                {isCompleted && (
                                    <View style={[styles.gradeBadge, { backgroundColor: gradeColors.border }]}>
                                        <Text style={[styles.gradeText, { color: '#FFFFFF' }]}>
                                            {course.Grade}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    );
                })}
            </ScrollView>

            <View style={styles.footer}>
                <View style={styles.footerRow}>
                    <Text style={{ color: '#16A34A', fontWeight: '600' }}>
                        Completed: {completedCredits}
                    </Text>
                    <Text style={{ color: colors.muted }}>
                        Total: {totalCredits}
                    </Text>
                </View>
                <View style={styles.progressBar}>
                    <View
                        style={[
                            styles.progressFill,
                            { width: `${Math.min((completedCredits / (totalCredits || 1)) * 100, 100)}%` }
                        ]}
                    />
                </View>
            </View>
        </View>
    );
};

export default function AcademicPlanScreen() {
    const { colors } = useTheme();
    const { user } = useAuth();
    const navigation = useNavigation();

    const semesters = user?.studentData?.Education?.Semesters || [];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.pageTitle, { color: colors.text }]}>
                    My Academic Plan
                </Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {semesters.map((semester, index) => {
                    // Calculate stats for this semester
                    const termTitle = semester.Term || `Semester ${index + 1}`;
                    const totalCredits = semester.Courses.reduce((sum, c) => sum + c.Credit, 0);
                    const completedCredits = semester.Courses
                        .filter(c => !!c.Grade)
                        .reduce((sum, c) => sum + c.Credit, 0);

                    // Format subtitle (e.g., GPA: 3.4)
                    const subtitle = semester.SemesterGpa
                        ? `GPA: ${semester.SemesterGpa.toFixed(2)}`
                        : 'Upcoming';

                    return (
                        <Section
                            key={index}
                            title={termTitle}
                            subtitle={subtitle}
                            courses={semester.Courses}
                            completedCredits={completedCredits}
                            totalCredits={totalCredits}
                        />
                    );
                })}

                {semesters.length === 0 && (
                    <View style={[styles.sectionCard, { backgroundColor: colors.card, justifyContent: 'center', alignItems: 'center' }]}>
                        <Text style={{ color: colors.muted }}>No academic data available.</Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        padding: 8,
        marginLeft: -8,
    },
    pageTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    scrollContent: {
        padding: 16,
        gap: 16,
    },
    sectionCard: {
        width: 300,
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
        height: '90%',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 4,
    },
    sectionSubtitle: {
        fontSize: 14,
        marginBottom: 16,
        fontWeight: '500',
    },
    subjectPill: {
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
        justifyContent: 'center',
    },
    courseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 4,
        gap: 8,
    },
    courseName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
    },
    courseIcons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    creditBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    creditText: {
        fontSize: 9,
        fontWeight: '700',
    },
    courseFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    gradeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    gradeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    footer: {
        marginTop: 'auto',
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    progressBar: {
        height: 6,
        backgroundColor: '#E5E7EB',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#16A34A',
        borderRadius: 3,
    }
});
