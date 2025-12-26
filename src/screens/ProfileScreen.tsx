import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Settings, LogOut, Bell, Shield, HelpCircle, Moon } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export function ProfileScreen() {
    const { logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();

    const menuItems = [
        { icon: User, label: 'Account Settings', color: '#3b82f6' },
        { icon: Bell, label: 'Notifications', color: '#8b5cf6' },
        { icon: Shield, label: 'Privacy & Security', color: '#10b981' },
        { icon: HelpCircle, label: 'Help & Support', color: '#f59e0b' },
    ];

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.title}>Profile</Text>
            </View>

            <ScrollView style={styles.content}>
                {/* User Info Card */}
                <View style={styles.userCard}>
                    <View style={styles.avatar}>
                        <User size={40} color="#ffffff" />
                    </View>
                    <Text style={styles.userName}>Student User</Text>
                    <Text style={styles.userEmail}>student@nu.edu.eg</Text>
                </View>

                {/* Menu Items */}
                <View style={styles.menuSection}>
                    {menuItems.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <TouchableOpacity key={index} style={styles.menuItem}>
                                <View style={[styles.iconContainer, { backgroundColor: `${item.color}15` }]}>
                                    <Icon size={22} color={item.color} />
                                </View>
                                <Text style={styles.menuLabel}>{item.label}</Text>
                                <Text style={styles.menuArrow}>›</Text>
                            </TouchableOpacity>
                        );
                    })}

                    {/* Dark Mode Toggle */}
                    <View style={styles.menuItem}>
                        <View style={[styles.iconContainer, { backgroundColor: '#8b5cf615' }]}>
                            <Moon size={22} color="#8b5cf6" />
                        </View>
                        <Text style={styles.menuLabel}>Dark Mode</Text>
                        <Switch
                            value={isDark}
                            onValueChange={toggleTheme}
                            trackColor={{ false: '#e2e8f0', true: '#3b82f6' }}
                            thumbColor={isDark ? '#ffffff' : '#f8fafc'}
                        />
                    </View>
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                    <LogOut size={20} color="#ef4444" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                <Text style={styles.version}>Version 1.0.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        padding: 16,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    content: {
        flex: 1,
    },
    userCard: {
        backgroundColor: '#ffffff',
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
        color: '#1e293b',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 14,
        color: '#64748b',
    },
    menuSection: {
        backgroundColor: '#ffffff',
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
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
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
        color: '#1e293b',
    },
    menuArrow: {
        fontSize: 24,
        color: '#cbd5e1',
        fontWeight: '300',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        marginHorizontal: 16,
        marginTop: 24,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#fee2e2',
        gap: 8,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ef4444',
    },
    version: {
        textAlign: 'center',
        color: '#94a3b8',
        fontSize: 12,
        marginTop: 24,
        marginBottom: 32,
    },
});
