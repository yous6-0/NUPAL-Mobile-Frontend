import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, LogOut, Bell, Shield, HelpCircle, Moon, Book, Award, GraduationCap, CalendarDays } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useMySchedule } from '../hooks/useMySchedule';
import { useNavigation } from '@react-navigation/native';

export function ProfileScreen() {
    const { logout, user } = useAuth();
    const { isDark, toggleTheme, colors } = useTheme();
    const navigation = useNavigation<any>();
    const { latestRegistration, loading: scheduleLoading } = useMySchedule();

    // Calculate academic stats
    const studentData = user?.studentData;
    const totalCredits = studentData?.Education?.TotalCredits || 0;

    // Determine academic level
    let academicLevel = 'Freshman';
    if (totalCredits >= 90) academicLevel = 'Senior';
    else if (totalCredits >= 60) academicLevel = 'Junior';
    else if (totalCredits >= 30) academicLevel = 'Sophomore';

    // Get latest GPA
    const semesters = studentData?.Education?.Semesters || [];
    const latestGpa = semesters.length > 0
        ? semesters[semesters.length - 1].CumulativeGpa
        : 0;

    const menuItems = [
        { icon: User, label: 'Account Settings', color: '#3b82f6' },
        { icon: Bell, label: 'Notifications', color: '#8b5cf6' },
        { icon: Shield, label: 'Privacy & Security', color: '#10b981' },
        { icon: HelpCircle, label: 'Help & Support', color: '#f59e0b' },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={[styles.header, { backgroundColor: 'transparent', borderBottomColor: 'transparent' }]}>
                <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
            </View>

            <ScrollView style={styles.content}>
                {/* User Info Card */}
                <View style={[styles.userCard, { backgroundColor: colors.card }]}>
                    <View style={styles.avatar}>
                        <User size={40} color="#ffffff" />
                    </View>
                    <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'Student User'}</Text>
                    <Text style={[styles.userEmail, { color: isDark ? '#cbd5e1' : '#64748b' }]}>{user?.email || 'student@nu.edu.eg'}</Text>
                </View>

                {/* Academic Overview */}
                <View style={[styles.statsRow, { marginHorizontal: 16, marginBottom: 24 }]}>
                    <View style={[styles.statItem, { backgroundColor: colors.card }]}>
                        <GraduationCap size={20} color="#3b82f6" />
                        <Text style={[styles.statValue, { color: colors.text }]}>{academicLevel}</Text>
                        <Text style={[styles.statLabel, { color: isDark ? '#94a3b8' : '#64748b' }]}>Level</Text>
                    </View>
                    <View style={[styles.statItem, { backgroundColor: colors.card }]}>
                        <Award size={20} color="#f59e0b" />
                        <Text style={[styles.statValue, { color: colors.text }]}>{latestGpa.toFixed(2)}</Text>
                        <Text style={[styles.statLabel, { color: isDark ? '#94a3b8' : '#64748b' }]}>GPA</Text>
                    </View>
                    <View style={[styles.statItem, { backgroundColor: colors.card }]}>
                        <Book size={20} color="#10b981" />
                        <Text style={[styles.statValue, { color: colors.text }]}>{totalCredits}</Text>
                        <Text style={[styles.statLabel, { color: isDark ? '#94a3b8' : '#64748b' }]}>Credits</Text>
                    </View>
                </View>

                {/* Schedule Registration Card */}
                <TouchableOpacity 
                    style={[styles.userCard, { backgroundColor: colors.card, marginTop: 0, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 }]}
                    onPress={() => navigation.navigate('Scheduling', { screen: 'My Schedule' })}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconContainer, { backgroundColor: '#3b82f615', width: 48, height: 48, borderRadius: 12, marginRight: 0 }]}>
                        <CalendarDays size={24} color="#3b82f6" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 4 }}>Semester Registration</Text>
                        {scheduleLoading ? (
                            <Text style={{ color: colors.muted, fontSize: 13 }}>Checking status…</Text>
                        ) : !latestRegistration ? (
                            <Text style={{ color: colors.muted, fontSize: 13 }}>No active registration</Text>
                        ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <View style={{ 
                                    width: 8, height: 8, borderRadius: 4, 
                                    backgroundColor: latestRegistration.status === 'Approved' ? '#10b981' : 
                                                     latestRegistration.status === 'Pending' ? '#f59e0b' : '#ef4444' 
                                }} />
                                <Text style={{ 
                                    color: latestRegistration.status === 'Approved' ? '#10b981' : 
                                           latestRegistration.status === 'Pending' ? '#f59e0b' : '#ef4444', 
                                    fontSize: 13, fontWeight: '600' 
                                }}>
                                    {latestRegistration.status}
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text style={[styles.menuArrow, { color: isDark ? '#cbd5e1' : '#94a3b8' }]}>›</Text>
                </TouchableOpacity>

                {/* Menu Items */}
                <View style={[styles.menuSection, { backgroundColor: colors.card }]}>
                    {menuItems.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <TouchableOpacity key={index} style={styles.menuItem}>
                                <View style={[styles.iconContainer, { backgroundColor: `${item.color}15` }]}>
                                    <Icon size={22} color={item.color} />
                                </View>
                                <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                                <Text style={[styles.menuArrow, { color: isDark ? '#cbd5e1' : '#94a3b8' }]}>›</Text>
                            </TouchableOpacity>
                        );
                    })}


                </View>

                {/* Logout Button */}
                <TouchableOpacity
                    style={[styles.logoutButton, { backgroundColor: colors.card, borderColor: '#fee2e2' }]}
                    onPress={logout}
                >
                    <LogOut size={20} color={colors.danger} />
                    <Text style={[styles.logoutText, { color: colors.danger }]}>Logout</Text>
                </TouchableOpacity>

                <Text style={[styles.version, { color: isDark ? '#94a3b8' : '#64748b' }]}>Version 1.0.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 16,
        borderBottomWidth: 0,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
    },
    userCard: {
        margin: 16,
        padding: 24,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#3b82f6',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    userName: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 14,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    statItem: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        gap: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: '700',
        marginTop: 4,
    },
    statLabel: {
        fontSize: 12,
    },
    menuSection: {
        marginHorizontal: 16,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 0,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    menuLabel: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
    },
    menuArrow: {
        fontSize: 24,
        fontWeight: '300',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 16,
        marginTop: 24,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        gap: 8,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
    },
    version: {
        textAlign: 'center',
        fontSize: 12,
        marginTop: 24,
        marginBottom: 32,
    },
});
