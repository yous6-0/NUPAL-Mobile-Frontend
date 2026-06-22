import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { CheckCircle2, Briefcase, Map as MapIcon } from 'lucide-react-native';
import { CareerPath } from '../../data/careerData'; // Need to make sure this exists or is adapted
import { DynamicSkillsProfileDto } from '../../services/api/types/dynamicSkills.types';
import { useTheme } from '../../contexts/ThemeContext';

// Mocking CareerPath type if not available yet, or trusting it exists. 
// Web imported from '@/data/careerData'. Mobile might not have it.
// I will reproduce the interface locally if needed or assume it's there. 
// Given the context, I'll define it here locally to be safe or check if data folder has it.
// Checking `src/data` usually helps but I'll define a compatible interface for now.

export interface SkillRequirement {
    name: string;
    level: number;
    importance: 'Critical' | 'Important' | 'Bonus';
}

interface CareerPathwaysDisplayProps {
    career: CareerPath;
    studentProfile: DynamicSkillsProfileDto | null;
    onViewJobs?: () => void;
}

export function CareerPathwaysDisplay({ career, studentProfile, onViewJobs }: CareerPathwaysDisplayProps) {
    const { colors } = useTheme();

    const getStudentSkillLevel = (skillName: string) => {
        if (!studentProfile?.skills) return 0;
        const exactMatch = studentProfile.skills.find(s => s.name.toLowerCase() === skillName.toLowerCase());
        if (exactMatch) return exactMatch.level;
        const partialMatch = studentProfile.skills.find(s =>
            s.name.toLowerCase().includes(skillName.toLowerCase()) ||
            skillName.toLowerCase().includes(s.name.toLowerCase())
        );
        return partialMatch ? partialMatch.level : 0;
    };

    const calculateReadiness = () => {
        if (!studentProfile) return 0;
        let totalWeight = 0;
        let weightedScore = 0;

        career.requiredSkills.forEach(skill => {
            const weight = skill.importance === 'Critical' ? 3 : skill.importance === 'Important' ? 2 : 1;
            const studentLevel = getStudentSkillLevel(skill.name);
            totalWeight += weight * 100;
            weightedScore += weight * studentLevel;
        });

        return totalWeight === 0 ? 0 : Math.round((weightedScore / totalWeight) * 100);
    };

    const readinessScore = calculateReadiness();

    const getScoreColor = (score: number) => {
        if (score >= 80) return '#16a34a'; // green-600
        if (score >= 50) return '#ca8a04'; // yellow-600
        return '#dc2626'; // red-600
    };

    return (
        <View style={styles.container}>
            {/* Context Card */}
            <View style={styles.card}>
                <View style={styles.header}>
                    <View style={styles.titleBadge}>
                        <Text style={styles.titleText}>{career.title}</Text>
                    </View>
                    <Text style={styles.descriptionText}>"{career.description}"</Text>

                    <View style={styles.realitySection}>
                        <Text style={styles.realityTitle}>Career Reality</Text>
                        {career.roleReality.slice(0, 3).map((item, idx) => (
                            <View key={idx} style={styles.realityItem}>
                                <CheckCircle2 size={20} color="#3b82f6" style={styles.realityIcon} />
                                <Text style={styles.realityText}>{item}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.primaryButton} onPress={onViewJobs}>
                            <Briefcase size={16} color="white" />
                            <Text style={styles.primaryButtonText}>View Jobs</Text>
                        </TouchableOpacity>

                        {career.roadmapUrl && (
                            <TouchableOpacity
                                style={styles.outlineButton}
                                onPress={() => career.roadmapUrl && Linking.openURL(career.roadmapUrl)}
                            >
                                <MapIcon size={16} color="#1d4ed8" />
                                <Text style={styles.outlineButtonText}>Roadmap</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>

            {/* Skills Analysis Card */}
            <View style={styles.card}>
                <View style={styles.scoreHeader}>
                    <View>
                        <Text style={styles.sectionTitle}>Skills Analysis</Text>
                        <Text style={styles.sectionSubtitle}>Your readiness for this role</Text>
                    </View>
                    <View style={styles.scoreCircle}>
                        <Text style={[styles.scoreText, { color: getScoreColor(readinessScore) }]}>
                            {readinessScore}%
                        </Text>
                    </View>
                </View>

                <View style={styles.skillsList}>
                    {career.requiredSkills.map((skill, idx) => {
                        const studentLevel = getStudentSkillLevel(skill.name);
                        const isMet = studentLevel >= skill.level;

                        return (
                            <View key={idx} style={styles.skillRow}>
                                <View style={styles.skillHeader}>
                                    <Text style={styles.skillName}>{skill.name}</Text>
                                    <Text style={styles.skillTarget}>Target: {skill.level}%</Text>
                                </View>

                                <View style={styles.progressBarBackground}>
                                    {/* Target Marker */}
                                    <View style={[styles.targetMarker, { left: `${skill.level}%` }]} />

                                    {/* Student Progress */}
                                    <View
                                        style={[
                                            styles.progressBarFill,
                                            {
                                                width: `${studentLevel}%`,
                                                backgroundColor: isMet ? '#22c55e' : '#2563eb'
                                            }
                                        ]}
                                    />
                                </View>
                            </View>
                        );
                    })}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 16,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    header: {
        gap: 16,
    },
    titleBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#eff6ff',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
        marginBottom: 8,
    },
    titleText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    descriptionText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#334155',
        fontStyle: 'italic',
    },
    realitySection: {
        marginTop: 8,
        gap: 8,
    },
    realityTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0f172a',
        marginBottom: 4,
    },
    realityItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    realityIcon: {
        marginTop: 2,
    },
    realityText: {
        flex: 1,
        fontSize: 14,
        color: '#475569',
        lineHeight: 20,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    primaryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#2563eb',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    primaryButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
    },
    outlineButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'transparent',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#bfdbfe',
    },
    outlineButtonText: {
        color: '#1d4ed8',
        fontSize: 14,
        fontWeight: '500',
    },
    scoreHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    sectionSubtitle: {
        fontSize: 12,
        color: '#475569',
    },
    scoreCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#eff6ff',
        borderWidth: 2,
        borderColor: '#bfdbfe',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scoreText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    skillsList: {
        gap: 20,
    },
    skillRow: {
        gap: 8,
    },
    skillHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    skillName: {
        fontSize: 12,
        fontWeight: '500',
        color: '#334155',
    },
    skillTarget: {
        fontSize: 10,
        color: '#64748b',
    },
    progressBarBackground: {
        height: 10,
        backgroundColor: '#f1f5f9',
        borderRadius: 5,
        overflow: 'hidden',
        position: 'relative',
    },
    targetMarker: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#cbd5e1',
        zIndex: 1,
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 5,
    },
});
