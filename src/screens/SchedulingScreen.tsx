import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarDays, Layers, Sparkles } from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';
import MyScheduleScreen from './Scheduling/MyScheduleScreen';
import BlocksExplorerScreen from './Scheduling/BlocksExplorerScreen';
import SmartRecommendationScreen from './Scheduling/SmartRecommendationScreen';

type Tab = 'my' | 'blocks' | 'smart';

const TABS: { id: Tab; label: string; short: string; Icon: React.FC<any> }[] = [
    { id: 'my', label: 'My Schedule', short: 'My Schedule', Icon: CalendarDays },
    { id: 'blocks', label: 'Blocks', short: 'Blocks', Icon: Layers },
    { id: 'smart', label: 'Smart Rec.', short: 'Smart Rec.', Icon: Sparkles },
];

export function SchedulingScreen() {
    const { colors, isDark } = useTheme();
    const [activeTab, setActiveTab] = useState<Tab>('my');

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                <Text style={styles.logo}>
                    <Text style={[styles.logoNU, { color: colors.primary }]}>NU</Text>
                    <Text style={[styles.logoPal, { color: colors.text }]}>Pal</Text>
                </Text>
                <Text style={[styles.screenTitle, { color: colors.text }]}>Scheduling</Text>
            </View>

            {/* Tab Bar */}
            <View style={[styles.tabBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                {TABS.map(({ id, short, Icon }) => {
                    const active = activeTab === id;
                    return (
                        <TouchableOpacity
                            key={id}
                            style={[styles.tab, active && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
                            onPress={() => setActiveTab(id)}
                        >
                            <Icon size={16} color={active ? colors.primary : colors.muted} strokeWidth={active ? 2.5 : 2} />
                            <Text style={[styles.tabLabel, { color: active ? colors.primary : colors.muted, fontWeight: active ? '700' : '500' }]}>
                                {short}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Active screen */}
            <View style={styles.content}>
                {activeTab === 'my' && <MyScheduleScreen />}
                {activeTab === 'blocks' && <BlocksExplorerScreen />}
                {activeTab === 'smart' && <SmartRecommendationScreen />}
            </View>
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
        borderBottomWidth: 1,
    },
    logo: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    logoNU: {
        color: '#2F80ED',
    },
    logoPal: {
        color: '#0F172A',
    },
    screenTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    tabBar: {
        flexDirection: 'row',
        borderBottomWidth: 1,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        paddingVertical: 12,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabLabel: {
        fontSize: 12,
    },
    content: {
        flex: 1,
    },
});
