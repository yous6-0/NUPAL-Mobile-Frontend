import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Search, Clock, User, MessageSquare } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { adminApi } from '../../services/api/adminApi';

interface ContactMessage {
    id: string;
    studentName: string;
    studentEmail: string;
    message: string;
    submittedAt: string;
}

export default function AdminMessagesScreen() {
    const { colors } = useTheme();
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    const loadMessages = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const data = await adminApi.getContactMessages();
            setMessages(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { loadMessages(); }, [loadMessages]);

    const filtered = messages.filter(m => 
        m.studentName.toLowerCase().includes(search.toLowerCase()) ||
        m.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
        m.message.toLowerCase().includes(search.toLowerCase())
    );

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: colors.text }]}>Contact Messages</Text>
                </View>
            </View>

            <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Search size={18} color={colors.muted} />
                <TextInput
                    style={[styles.searchInput, { color: colors.text }]}
                    placeholder="Search messages..."
                    placeholderTextColor={colors.muted}
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            {loading && !refreshing ? (
                <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
            ) : (
                <ScrollView 
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadMessages(true)} tintColor={colors.primary} />}
                >
                    {filtered.length === 0 ? (
                        <Text style={{ textAlign: 'center', color: colors.muted, marginTop: 40 }}>No messages found.</Text>
                    ) : (
                        filtered.map((m, idx) => {
                            const uniqueKey = typeof m.id === 'object' ? `${m.studentEmail}-${idx}` : (m.id || `${m.studentEmail}-${idx}`);
                            return (
                                <View key={uniqueKey} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                    <View style={styles.cardHeader}>
                                        <View style={[styles.avatar, { backgroundColor: colors.primary + '20' }]}>
                                            <User size={18} color={colors.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.name, { color: colors.text }]}>{m.studentName}</Text>
                                            <View style={styles.meta}>
                                                <Text style={[styles.email, { color: colors.primary }]}>{m.studentEmail}</Text>
                                                <Text style={[styles.dot, { color: colors.muted }]}>•</Text>
                                                <Clock size={12} color={colors.muted} />
                                                <Text style={[styles.date, { color: colors.muted }]}>{formatDate(m.submittedAt)}</Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={[styles.messageBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                        <MessageSquare size={16} color={colors.muted} style={{ marginTop: 2, marginRight: 8 }} />
                                        <Text style={[styles.message, { color: colors.text }]}>{m.message}</Text>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { padding: 16, borderBottomWidth: 1 },
    title: { fontSize: 20, fontWeight: '700' },
    searchBox: { flexDirection: 'row', alignItems: 'center', margin: 16, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderRadius: 12, gap: 10 },
    searchInput: { flex: 1, fontSize: 15 },
    list: { paddingHorizontal: 16, paddingBottom: 40 },
    card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
    avatar: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    name: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
    meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    email: { fontSize: 12, fontWeight: '600' },
    dot: { fontSize: 12 },
    date: { fontSize: 12 },
    messageBox: { flexDirection: 'row', padding: 12, borderRadius: 10, borderWidth: 1 },
    message: { flex: 1, fontSize: 14, lineHeight: 20 },
});
