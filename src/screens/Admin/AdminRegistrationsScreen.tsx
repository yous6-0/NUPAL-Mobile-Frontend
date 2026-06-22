import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, RefreshControl, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClipboardList, Search, Clock, User, Check, X, Edit3, Menu, ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { adminApi } from '../../services/api/adminApi';
import { AdminDrawerModal } from '../../components/navigation/AdminDrawerModal';
import { useNavigation } from '@react-navigation/native';

export default function AdminRegistrationsScreen() {
    const { colors } = useTheme();
    const [registrations, setRegistrations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const navigation = useNavigation<any>();

    // Modal state
    const [selectedReg, setSelectedReg] = useState<any>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [adminNote, setAdminNote] = useState('');

    const loadRegistrations = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const data = await adminApi.getRegistrations();
            setRegistrations(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { loadRegistrations(); }, [loadRegistrations]);

    const handleAction = async (status: 'Approved' | 'Rejected') => {
        if (!selectedReg) return;
        try {
            await adminApi.approveRegistration(selectedReg.registrationId || selectedReg.id, { status, adminNote });
            Alert.alert('Success', `Registration ${status.toLowerCase()}`);
            setModalVisible(false);
            setSelectedReg(null);
            setAdminNote('');
            loadRegistrations();
        } catch (e) {
            console.error(e);
            Alert.alert('Error', 'Failed to update registration.');
        }
    };

    const filtered = registrations.filter(r => 
        (r.studentName || '').toLowerCase().includes(search.toLowerCase()) ||
        (r.studentEmail || '').toLowerCase().includes(search.toLowerCase()) ||
        (r.status || '').toLowerCase().includes(search.toLowerCase())
    );

    const formatDate = (dateStr: string) => {
        if (!dateStr) return 'N/A';
        const d = new Date(dateStr);
        return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    };

    const getStatusColor = (status: string) => {
        if (status === 'Approved') return '#10b981';
        if (status === 'Rejected') return '#ef4444';
        return '#f59e0b'; // Pending
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: colors.text }]}>Student Registrations</Text>
                </View>
                <TouchableOpacity onPress={() => setDrawerVisible(true)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Menu size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Search size={18} color={colors.muted} />
                <TextInput
                    style={[styles.searchInput, { color: colors.text }]}
                    placeholder="Search name, email, status..."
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
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadRegistrations(true)} tintColor={colors.primary} />}
                >
                    {filtered.length === 0 ? (
                        <Text style={{ textAlign: 'center', color: colors.muted, marginTop: 40 }}>No registrations found.</Text>
                    ) : (
                        filtered.map((r, idx) => {
                            const uniqueKey = r.registrationId || r.id || idx.toString();
                            const sc = getStatusColor(r.status);
                            return (
                                <View key={uniqueKey} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                    <View style={styles.cardHeader}>
                                        <View style={[styles.avatar, { backgroundColor: colors.primary + '20' }]}>
                                            <User size={18} color={colors.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.name, { color: colors.text }]}>{r.studentName}</Text>
                                            <Text style={[styles.email, { color: colors.primary }]}>{r.studentEmail}</Text>
                                        </View>
                                        <View style={[styles.badge, { backgroundColor: sc + '20' }]}>
                                            <Text style={[styles.badgeText, { color: sc }]}>{r.status}</Text>
                                        </View>
                                    </View>
                                    
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                                        <Clock size={14} color={colors.muted} />
                                        <Text style={{ color: colors.muted, fontSize: 12 }}>{formatDate(r.submissionDate)}</Text>
                                    </View>

                                    <View style={{ flexDirection: 'row', gap: 10 }}>
                                        <TouchableOpacity 
                                            style={[styles.actionBtn, { borderColor: colors.border, flex: 1 }]}
                                            onPress={() => {
                                                setSelectedReg(r);
                                                setAdminNote(r.adminNote || '');
                                                setModalVisible(true);
                                            }}
                                        >
                                            <Edit3 size={16} color={colors.text} />
                                            <Text style={{ color: colors.text, fontWeight: '600' }}>Review</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            )}

            {/* Modal for Approving/Rejecting */}
            <Modal visible={modalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>Review Registration</Text>
                        
                        {selectedReg && (
                            <View style={{ marginBottom: 16 }}>
                                <Text style={{ color: colors.text, fontWeight: '600' }}>Student: <Text style={{fontWeight:'400'}}>{selectedReg.studentName}</Text></Text>
                                <Text style={{ color: colors.text, fontWeight: '600' }}>Email: <Text style={{fontWeight:'400'}}>{selectedReg.studentEmail}</Text></Text>
                                <Text style={{ color: colors.text, fontWeight: '600' }}>Status: <Text style={{fontWeight:'400'}}>{selectedReg.status}</Text></Text>
                            </View>
                        )}

                        <Text style={[styles.inputLabel, { color: colors.text }]}>Admin Note (Optional)</Text>
                        <TextInput
                            style={[styles.textArea, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
                            multiline
                            numberOfLines={3}
                            value={adminNote}
                            onChangeText={setAdminNote}
                            placeholder="Add a note..."
                            placeholderTextColor={colors.muted}
                        />

                        <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
                            <TouchableOpacity style={[styles.modalBtn, { backgroundColor: '#ef4444' }]} onPress={() => handleAction('Rejected')}>
                                <X size={16} color="#fff" />
                                <Text style={{ color: '#fff', fontWeight: '700' }}>Reject</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalBtn, { backgroundColor: '#10b981' }]} onPress={() => handleAction('Approved')}>
                                <Check size={16} color="#fff" />
                                <Text style={{ color: '#fff', fontWeight: '700' }}>Approve</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <TouchableOpacity style={{ marginTop: 16, alignItems: 'center' }} onPress={() => setModalVisible(false)}>
                            <Text style={{ color: colors.muted, fontWeight: '600' }}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
            <AdminDrawerModal visible={drawerVisible} onClose={() => setDrawerVisible(false)} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    title: { fontSize: 20, fontWeight: '700' },
    searchBox: { flexDirection: 'row', alignItems: 'center', margin: 16, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderRadius: 12, gap: 10 },
    searchInput: { flex: 1, fontSize: 15 },
    list: { paddingHorizontal: 16, paddingBottom: 40 },
    card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
    avatar: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    name: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
    email: { fontSize: 12, fontWeight: '600' },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    badgeText: { fontSize: 12, fontWeight: '700' },
    actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderWidth: 1, borderRadius: 10 },
    
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    modalContent: { borderRadius: 16, borderWidth: 1, padding: 20 },
    modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 16 },
    inputLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
    textArea: { borderWidth: 1, borderRadius: 10, padding: 12, textAlignVertical: 'top', height: 80 },
    modalBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 10 },
});
