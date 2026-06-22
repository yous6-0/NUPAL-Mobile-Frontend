import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowRight, Brain } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';

export const PersonalMapCard = () => {
    const navigation = useNavigation();
    const { colors } = useTheme();

    return (
        <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Academic Journey</Text>
            <TouchableOpacity
                style={[styles.personalCard]}
                onPress={() => (navigation as any).navigate('StudentMindMap', { initialMap: 'personal' })}
            >
                <View style={styles.personalCardContent}>
                    <View style={[styles.iconBox, { backgroundColor: '#EEF2FF' }]}>
                        <Brain size={32} color="#4F46E5" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>Academic Map</Text>
                        <Text style={styles.cardDesc}>Visualize your entire academic journey in a single, interactive knowledge graph.</Text>
                    </View>
                    <View style={styles.actionButton}>
                        <ArrowRight size={20} color="#fff" />
                    </View>
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    section: {
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        marginBottom: 8,
    },
    personalCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    personalCardContent: {
        padding: 24,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    iconBox: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardTitle: {
        color: '#0f172a',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 4,
    },
    cardDesc: {
        color: '#64748b',
        fontSize: 13,
        lineHeight: 18,
    },
    actionButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#4F46E5',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
