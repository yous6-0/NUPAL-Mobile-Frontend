import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert, Modal, TextInput, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookOpen, Plus, Trash2, Edit3, X, Search, Menu, ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { adminApi } from '../../services/api/adminApi';
import type { AdminCourseMapping, CourseMappingPayload } from '../../services/api/types/admin.types';
import { AdminDrawerModal } from '../../components/navigation/AdminDrawerModal';
import { useNavigation } from '@react-navigation/native';

const EMPTY_FORM: CourseMappingPayload = { courseCode: '', courseNames: [], credits: 3, category: '' };

export default function AdminCourseMappingsScreen() {
  const { colors } = useTheme();
  const [mappings, setMappings] = useState<AdminCourseMapping[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseMappingPayload>(EMPTY_FORM);
  const [namesStr, setNamesStr] = useState('');
  const [saving, setSaving] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const navigation = useNavigation<any>();

  const load = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    try {
      const data = await adminApi.getMappings();
      setMappings(data);
    } catch (e: any) {
      console.error('Failed to load mappings:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = mappings.filter(m => {
    if (!search) return true;
    const s = search.toLowerCase();
    return m.courseCode.toLowerCase().includes(s) ||
      m.courseNames.some(n => n.toLowerCase().includes(s)) ||
      m.category.toLowerCase().includes(s);
  });

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setNamesStr('');
    setShowForm(true);
  };

  const openEdit = (m: AdminCourseMapping) => {
    setEditId(m.id);
    setForm({ courseCode: m.courseCode, courseNames: m.courseNames, credits: m.credits, category: m.category });
    setNamesStr(m.courseNames.join(', '));
    setShowForm(true);
  };

  const handleSave = async () => {
    const payload: CourseMappingPayload = {
      ...form,
      courseNames: namesStr.split(',').map(n => n.trim()).filter(Boolean),
    };
    if (!payload.courseCode || payload.courseNames.length === 0) {
      Alert.alert('Validation', 'Course code and at least one name are required.');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await adminApi.updateMapping(editId, payload);
      } else {
        await adminApi.createMapping(payload);
      }
      setShowForm(false);
      await load(true);
    } catch (e: any) {
      Alert.alert('❌ Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAll = () => {
    Alert.alert('Delete All Mappings', 'This will permanently delete ALL course mappings. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete All', style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.deleteAllMappings();
            await load(true);
          } catch (e: any) {
            Alert.alert('❌ Error', e.message);
          }
        },
      },
    ]);
  };

  const renderMapping = ({ item }: { item: AdminCourseMapping }) => (
    <TouchableOpacity
      style={[styles.mappingCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => openEdit(item)}
      activeOpacity={0.7}
    >
      <View style={styles.mappingHeader}>
        <Text style={[styles.mappingCode, { color: colors.primary }]}>{item.courseCode}</Text>
        <View style={[styles.catBadge, { backgroundColor: '#f59e0b18' }]}>
          <Text style={[styles.catText, { color: '#f59e0b' }]}>{item.category || '—'}</Text>
        </View>
        <Text style={[styles.creditText, { color: colors.muted }]}>{item.credits} cr</Text>
      </View>
      <Text style={[styles.mappingNames, { color: colors.muted }]} numberOfLines={2}>
        {item.courseNames.join(' · ')}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={[styles.headerIcon, { backgroundColor: '#f59e0b18' }]}>
          <BookOpen size={18} color="#f59e0b" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Course Mappings</Text>
          <Text style={[styles.headerSub, { color: colors.muted }]}>{mappings.length} mappings</Text>
        </View>
        <TouchableOpacity onPress={openCreate} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
          <Plus size={16} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleDeleteAll} style={[styles.addBtn, { backgroundColor: '#ef444420' }]}>
          <Trash2 size={16} color="#ef4444" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setDrawerVisible(true)} style={{ marginLeft: 8 }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Menu size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Search size={16} color={colors.muted} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search mappings…"
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderMapping}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />}
          ListEmptyComponent={<View style={styles.center}><Text style={{ color: colors.muted }}>No mappings found</Text></View>}
        />
      )}

      {/* Create/Edit Modal */}
      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <X size={22} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text, marginLeft: 12, flex: 1 }]}>
              {editId ? 'Edit Mapping' : 'New Mapping'}
            </Text>
          </View>
          <ScrollView contentContainerStyle={styles.formScroll}>
            <Text style={[styles.formLabel, { color: colors.muted }]}>Course Code *</Text>
            <TextInput
              style={[styles.formInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              value={form.courseCode}
              onChangeText={t => setForm(f => ({ ...f, courseCode: t }))}
              placeholder="e.g. CS101"
              placeholderTextColor={colors.muted}
            />
            <Text style={[styles.formLabel, { color: colors.muted }]}>Course Names (comma-separated) *</Text>
            <TextInput
              style={[styles.formInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card, minHeight: 60 }]}
              value={namesStr}
              onChangeText={setNamesStr}
              placeholder="e.g. Intro to CS, Introduction to Computer Science"
              placeholderTextColor={colors.muted}
              multiline
            />
            <Text style={[styles.formLabel, { color: colors.muted }]}>Credits</Text>
            <TextInput
              style={[styles.formInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              value={String(form.credits)}
              onChangeText={t => setForm(f => ({ ...f, credits: parseInt(t) || 0 }))}
              keyboardType="number-pad"
            />
            <Text style={[styles.formLabel, { color: colors.muted }]}>Category</Text>
            <TextInput
              style={[styles.formInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              value={form.category}
              onChangeText={t => setForm(f => ({ ...f, category: t }))}
              placeholder="e.g. Core, Elective, Major"
              placeholderTextColor={colors.muted}
            />
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: saving ? colors.border : colors.primary }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? <ActivityIndicator size="small" color="#fff" /> : null}
              <Text style={styles.saveText}>{saving ? 'Saving…' : (editId ? 'Update' : 'Create')}</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
      <AdminDrawerModal visible={drawerVisible} onClose={() => setDrawerVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  headerIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 1 },
  addBtn: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', margin: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  list: { padding: 12, paddingBottom: 32 },
  mappingCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10 },
  mappingHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  mappingCode: { fontSize: 14, fontWeight: '700' },
  catBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  catText: { fontSize: 11, fontWeight: '600' },
  creditText: { fontSize: 12, marginLeft: 'auto' },
  mappingNames: { fontSize: 12, lineHeight: 17 },
  formScroll: { padding: 20, paddingBottom: 40 },
  formLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: 16 },
  formInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 10, marginTop: 28 },
  saveText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
