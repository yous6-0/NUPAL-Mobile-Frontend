import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Code, Brain, BarChart, Cloud, Shield, LucideIcon } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface CareerCategoryBoxProps {
    id: string;
    title: string;
    iconName: string;
    isSelected: boolean;
    onPress: () => void;
}

const iconMap: { [key: string]: LucideIcon } = {
    'Code': Code,
    'Brain': Brain,
    'BarChart': BarChart,
    'Cloud': Cloud,
    'Shield': Shield
};

export function CareerCategoryBox({ id, title, iconName, isSelected, onPress }: CareerCategoryBoxProps) {
    const { colors } = useTheme();
    const Icon = iconMap[iconName] || Code;

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            style={[
                styles.container,
                { backgroundColor: isSelected ? 'white' : 'white' }, // Keep white background for now, or adapt to theme
                isSelected && styles.selectedBorder
            ]}
        >
            <Icon
                size={32}
                color={isSelected ? '#1e293b' : '#94a3b8'} // slate-900 : slate-400
                style={styles.icon}
            />

            <Text style={[
                styles.title,
                { color: isSelected ? '#2563eb' : '#64748b' } // blue-600 : slate-500
            ]}>
                {title}
            </Text>

            {/* Active Bottom Border Indicator */}
            {isSelected && (
                <View style={styles.activeIndicator} />
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingHorizontal: 24, // px-6
        paddingVertical: 16,   // py-4
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center', // Center content
        gap: 8,
        borderRadius: 8, // Just in case, though web version didn't specify radius on the button itself but used it in a grid probably
        // Shadows/Elevation if needed
    },
    selectedBorder: {
        // Web uses absolute bottom border, implemented below
    },
    icon: {
        // transition is not native, handled by state change re-render
    },
    title: {
        fontSize: 14,
        fontWeight: '500', // font-medium
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: '#2563eb', // blue-600
    }
});
