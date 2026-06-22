import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowRight } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';

export const TracksWidget = () => {
    const navigation = useNavigation();
    const { colors, isDark } = useTheme();

    const openMap = (type: 'general' | 'media' | 'bigdata') => {
        // Navigate to StudentMindMap with the specific map type
        (navigation as any).navigate('StudentMindMap', { initialMap: type, viewMode: 'map' });
    };

    return (
        <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Specialization Tracks</Text>
            <Text style={styles.sectionSubtitle}>Found your best tracks based on your interests.</Text>

            <View style={styles.grid}>
                {/* General Track */}
                <TouchableOpacity style={[styles.trackCard, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => openMap('general')}>
                    <View style={[styles.trackHeader, { backgroundColor: isDark ? '#1e293b' : '#EFF6FF' }]}>
                        <Text style={[styles.trackTag, { color: isDark ? '#60a5fa' : '#1D4ED8' }]}>OPEN MATRIX</Text>
                    </View>
                    <View style={styles.trackBody}>
                        <Text style={[styles.trackTitle, { color: colors.text }]}>General Track</Text>
                        <Text style={[styles.trackDesc, { color: colors.text, opacity: 0.7 }]}>Comprehensive CS foundations including algorithms, networks, and theory.</Text>
                        <View style={styles.exploreRow}>
                            <Text style={[styles.exploreText, { color: colors.primary }]}>Explore Full Roadmap</Text>
                            <ArrowRight size={16} color={colors.primary} />
                        </View>
                    </View>
                </TouchableOpacity>

                {/* Media Track */}
                <TouchableOpacity style={[styles.trackCard, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => openMap('media')}>
                    <View style={[styles.trackHeader, { backgroundColor: isDark ? '#312e81' : '#FDF2F8' }]}>
                        <Text style={[styles.trackTag, { color: isDark ? '#f472b6' : '#BE185D' }]}>OPEN MATRIX</Text>
                    </View>
                    <View style={styles.trackBody}>
                        <Text style={[styles.trackTitle, { color: colors.text }]}>Media Informatics</Text>
                        <Text style={[styles.trackDesc, { color: colors.text, opacity: 0.7 }]}>Focus on 3D graphics, computer vision, and interactive multimedia systems.</Text>
                        <View style={styles.exploreRow}>
                            <Text style={[styles.exploreText, { color: isDark ? '#fb7185' : '#DB2777' }]}>Explore Full Roadmap</Text>
                            <ArrowRight size={16} color={isDark ? '#fb7185' : '#DB2777'} />
                        </View>
                    </View>
                </TouchableOpacity>

                {/* Big Data Track */}
                <TouchableOpacity style={[styles.trackCard, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => openMap('bigdata')}>
                    <View style={[styles.trackHeader, { backgroundColor: isDark ? '#451a03' : '#FFFBEB' }]}>
                        <Text style={[styles.trackTag, { color: isDark ? '#fbbf24' : '#B45309' }]}>OPEN MATRIX</Text>
                    </View>
                    <View style={styles.trackBody}>
                        <Text style={[styles.trackTitle, { color: colors.text }]}>Big Data</Text>
                        <Text style={[styles.trackDesc, { color: colors.text, opacity: 0.7 }]}>Specialize in data mining, parallel computing, and intelligent systems.</Text>
                        <View style={styles.exploreRow}>
                            <Text style={[styles.exploreText, { color: isDark ? '#f59e0b' : '#D97706' }]}>Explore Full Roadmap</Text>
                            <ArrowRight size={16} color={isDark ? '#f59e0b' : '#D97706'} />
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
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
    grid: {
        gap: 16,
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
