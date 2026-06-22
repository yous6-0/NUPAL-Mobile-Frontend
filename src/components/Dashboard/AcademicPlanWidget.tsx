import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowRight } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';

export const AcademicPlanWidget = () => {
    const navigation = useNavigation();
    const { colors, isDark } = useTheme();

    return (
        <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Academic Plan</Text>
            <Text style={styles.sectionSubtitle}>Monitor your progress and course requirements.</Text>

            <TouchableOpacity
                style={[styles.trackCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => (navigation as any).navigate('AcademicPlan')}
            >
                <View style={[styles.trackHeader, { backgroundColor: isDark ? '#312e81' : '#FDF2F8' }]}>
                    <Text style={[styles.trackTag, { color: isDark ? '#f472b6' : '#BE185D' }]}>DETAILED PLAN</Text>
                </View>
                <View style={styles.trackBody}>
                    <Text style={[styles.trackTitle, { color: colors.text }]}>Full Curriculum</Text>
                    <Text style={[styles.trackDesc, { color: colors.text, opacity: 0.7 }]}>
                        View all semesters, completed credits, and upcoming course requirements in one place.
                    </Text>
                    <View style={styles.exploreRow}>
                        <Text style={[styles.exploreText, { color: isDark ? '#fb7185' : '#DB2777' }]}>Open Full Academic Plan</Text>
                        <ArrowRight size={16} color={isDark ? '#fb7185' : '#DB2777'} />
                    </View>
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    section: {
        marginBottom: 24,
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        marginBottom: 4,
    },
    sectionSubtitle: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 20,
    },
    trackCard: {
        borderRadius: 20,
        borderWidth: 1,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    trackHeader: {
        paddingVertical: 12,
        paddingHorizontal: 20,
    },
    trackTag: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
    },
    trackBody: {
        padding: 20,
    },
    trackTitle: {
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 8,
    },
    trackDesc: {
        fontSize: 14,
        marginBottom: 20,
        lineHeight: 20,
    },
    exploreRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    exploreText: {
        fontSize: 14,
        fontWeight: '700',
    },
});
