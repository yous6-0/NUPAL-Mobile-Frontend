import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert, TextInput, Modal, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Layers, Trash2, ChevronDown, ChevronUp, Calendar,
  Search, Upload, Plus, FileText, X, Edit3, Menu, ChevronLeft
} from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../../contexts/ThemeContext';
import { adminApi } from '../../services/api/adminApi';
import { apiClient } from '../../services/api/baseClient';
import { AdminDrawerModal } from '../../components/navigation/AdminDrawerModal';
import { useNavigation } from '@react-navigation/native';

const LEVELS = ['ALL', 'FR', 'SO', 'JR', 'SR'];
const SEMESTERS = ['ALL', 'Fall 2025', 'Spring 2026'];

interface BlockItem {
  blockId: string;
  semester?: string;
  major?: string;
  level?: string;
  totalCredits: number;
  courses: any[];
}

export default function AdminBlocksScreen() {
  const { colors } = useTheme();
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [level, setLevel] = useState('ALL');
  const [semester, setSemester] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const navigation = useNavigation<any>();

  // Add Block Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addMode, setAddMode] = useState<'choice' | 'ai' | 'manual'>('choice');
  const [isParsing, setIsParsing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; uri: string } | null>(null);

  // Manual add form
  const [manualForm, setManualForm] = useState({
    blockId: '',
    semester: 'Fall 2025',
    totalCredits: 15,
  });
  const [savingManual, setSavingManual] = useState(false);

  // Edit Block Modal
  const [editBlock, setEditBlock] = useState<BlockItem | null>(null);
  const [editForm, setEditForm] = useState({ blockId: '', semester: 'Fall 2025', totalCredits: 15 });
  const [savingEdit, setSavingEdit] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    try {
      const lvl = level === 'ALL' ? undefined : level;
      const sem = semester === 'ALL' ? undefined : semester;
      const data = await adminApi.getBlocks(lvl, sem);
      setBlocks(data as BlockItem[]);
    } catch (e: any) {
      console.error('Failed to load blocks:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [level, semester]);

  useEffect(() => { load(); }, [load]);

  // Search filter
  const filtered = blocks.filter(b => {
    if (!search) return true;
    const q = search.toLowerCase();
    return b.blockId.toLowerCase().includes(q) ||
      (b.courses || []).some((c: any) =>
        (c.CourseName || c.courseName || '').toLowerCase().includes(q) ||
        (c.CourseId || c.courseId || '').toLowerCase().includes(q)
      ) ||
      (b.major || '').toLowerCase().includes(q);
  });

  const handleDelete = (blockId: string, sem?: string) => {
    Alert.alert('Delete Block', `Delete block "${blockId}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.deleteBlock(blockId, sem);
            await load(true);
          } catch (e: any) {
            Alert.alert('❌ Error', e.message);
          }
        },
      },
    ]);
  };

  const handleOpenEdit = (item: BlockItem) => {
    setEditForm({ blockId: item.blockId, semester: item.semester || 'Fall 2025', totalCredits: item.totalCredits });
    setEditBlock(item);
  };

  const handleSaveEdit = async () => {
    if (!editBlock) return;
    setSavingEdit(true);
    try {
      await adminApi.updateBlock(editBlock.blockId, editBlock.semester || '', {
        blockId: editForm.blockId,
        semester: editForm.semester,
        totalCredits: editForm.totalCredits,
        courses: editBlock.courses,
      });
      setEditBlock(null);
      await load(true);
    } catch (e: any) {
      Alert.alert('❌ Error', e.message || 'Failed to update block.');
    } finally {
      setSavingEdit(false);
    }
  };

  // PDF Upload
  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedFile({ name: asset.name, uri: asset.uri });
      }
    } catch (e: any) {
      Alert.alert('Error', 'Could not pick file');
    }
  };

  const handleParsePdf = async () => {
    if (!selectedFile) return;
    setIsParsing(true);
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: selectedFile.uri,
        name: selectedFile.name,
        type: 'application/pdf',
      } as any);

      const result = await apiClient.postFormData<any>('/api/admin/blocks/parse-pdf', formData, 120000);
      Alert.alert('✅ Parsed Successfully', `Extracted block data. ${JSON.stringify(result).slice(0, 100)}…`);
      setShowAddModal(false);
      setSelectedFile(null);
      setAddMode('choice');
      await load(true);
    } catch (e: any) {
      Alert.alert('❌ Parse Failed', e.message);
    } finally {
      setIsParsing(false);
    }
  };

  // Manual create
  const handleManualCreate = async () => {
    if (!manualForm.blockId) {
      Alert.alert('Validation', 'Block ID is required');
      return;
    }
    setSavingManual(true);
    try {
      await adminApi.createBlock({
        blockId: manualForm.blockId,
        semester: manualForm.semester,
        totalCredits: manualForm.totalCredits,
        courses: [],
      });
      setShowAddModal(false);
      setAddMode('choice');
      await load(true);
    } catch (e: any) {
      Alert.alert('❌ Error', e.message);
    } finally {
      setSavingManual(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpanded(prev => prev === id ? null : id);
  };

  const renderBlock = ({ item }: { item: BlockItem }) => {
    const isOpen = expanded === item.blockId;
    const courses = item.courses || [];
    const days = new Set<string>();
    courses.forEach((c: any) => {
      const day = c.Day || c.day;
      if (day) days.add(day);
    });

    return (
      <View style={[styles.blockCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity style={styles.blockHeader} onPress={() => toggleExpand(item.blockId)} activeOpacity={0.7}>
          <View style={{ flex: 1 }}>
            <View style={styles.blockTitleRow}>
              <Text style={[styles.blockId, { color: colors.primary }]}>{item.blockId}</Text>
              {item.semester && (
                <View style={[styles.semBadge, { backgroundColor: '#3b82f618' }]}>
                  <Calendar size={10} color="#3b82f6" />
                  <Text style={[styles.semText, { color: '#3b82f6' }]}>{item.semester}</Text>
                </View>
              )}
            </View>
            <View style={styles.blockMeta}>
              <Text style={[styles.metaText, { color: colors.muted }]}>{item.totalCredits} credits</Text>
              <Text style={[styles.metaText, { color: colors.muted }]}>·</Text>
              <Text style={[styles.metaText, { color: colors.muted }]}>{courses.length} courses</Text>
              <Text style={[styles.metaText, { color: colors.muted }]}>·</Text>
              <Text style={[styles.metaText, { color: colors.muted }]}>{days.size} days</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => handleOpenEdit(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{ marginRight: 6 }}
          >
            <Edit3 size={16} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDelete(item.blockId, item.semester)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{ marginRight: 8 }}
          >
            <Trash2 size={16} color="#ef4444" />
          </TouchableOpacity>
          {isOpen ? <ChevronUp size={18} color={colors.muted} /> : <ChevronDown size={18} color={colors.muted} />}
        </TouchableOpacity>

        {isOpen && courses.length > 0 && (
          <View style={[styles.coursesList, { borderTopColor: colors.border }]}>
            {courses.map((c: any, idx: number) => {
              const name = c.CourseName || c.courseName || '—';
              const code = c.CourseId || c.courseId || '';
              const day = c.Day || c.day || '';
              const start = c.Start || c.start || '';
              const end = c.End || c.end || '';
              const instructor = c.Instructor || c.instructor || '';
              return (
                <View key={idx} style={styles.courseItem}>
                  <View style={styles.courseMain}>
                    <Text style={[styles.courseCode, { color: colors.primary }]}>{code}</Text>
                    <Text style={[styles.courseName, { color: colors.text }]} numberOfLines={1}>{name}</Text>
                  </View>
                  <View style={styles.courseDetail}>
                    <Text style={[styles.courseInfo, { color: colors.muted }]}>{day} {start}–{end}</Text>
                    {instructor ? <Text style={[styles.courseInfo, { color: colors.muted }]}>  {instructor}</Text> : null}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={[styles.headerIcon, { backgroundColor: '#3b82f618' }]}>
          <Layers size={18} color="#3b82f6" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Scheduling Blocks</Text>
          <Text style={[styles.headerSub, { color: colors.muted }]}>{blocks.length} blocks</Text>
        </View>
        <TouchableOpacity
          onPress={() => { setAddMode('choice'); setShowAddModal(true); }}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
        >
          <Plus size={16} color="#fff" />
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
          placeholder="Search blocks or courses…"
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <X size={16} color={colors.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Level + Semester Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {LEVELS.map(l => (
            <TouchableOpacity
              key={l}
              style={[styles.filterBtn, level === l && { backgroundColor: colors.primary }]}
              onPress={() => setLevel(l)}
            >
              <Text style={[styles.filterText, { color: level === l ? '#fff' : colors.muted }]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {SEMESTERS.map(s => (
            <TouchableOpacity
              key={s}
              style={[styles.semFilterBtn, semester === s && { backgroundColor: '#6366f1' }]}
              onPress={() => setSemester(s)}
            >
              <Text style={[styles.filterText, { color: semester === s ? '#fff' : colors.muted }]}>
                {s === 'ALL' ? 'All Sems' : s}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => `${item.blockId}-${item.semester || ''}`}
          renderItem={renderBlock}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />}
          ListEmptyComponent={<View style={styles.center}><Text style={{ color: colors.muted }}>No blocks found</Text></View>}
        />
      )}

      {/* Add Block Modal */}
      <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => { setShowAddModal(false); setAddMode('choice'); setSelectedFile(null); }}>
              <X size={22} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text, marginLeft: 12 }]}>
              {addMode === 'choice' ? 'Add New Block' : addMode === 'ai' ? 'AI PDF Parser' : 'Create Block'}
            </Text>
          </View>

          <ScrollView contentContainerStyle={styles.modalScroll}>
            {/* Choice Screen */}
            {addMode === 'choice' && (
              <View style={styles.choiceContainer}>
                <TouchableOpacity
                  style={[styles.choiceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => setAddMode('ai')}
                >
                  <View style={[styles.choiceIcon, { backgroundColor: '#3b82f618' }]}>
                    <FileText size={28} color="#3b82f6" />
                  </View>
                  <Text style={[styles.choiceTitle, { color: colors.text }]}>AI Parser</Text>
                  <Text style={[styles.choiceSub, { color: colors.muted }]}>Upload PDF schedule</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.choiceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => setAddMode('manual')}
                >
                  <View style={[styles.choiceIcon, { backgroundColor: '#22c55e18' }]}>
                    <Plus size={28} color="#22c55e" />
                  </View>
                  <Text style={[styles.choiceTitle, { color: colors.text }]}>Manual</Text>
                  <Text style={[styles.choiceSub, { color: colors.muted }]}>Create empty block</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* AI Parser Screen */}
            {addMode === 'ai' && (
              <View style={styles.aiContainer}>
                <TouchableOpacity
                  style={[styles.uploadZone, { borderColor: colors.border, backgroundColor: colors.card }]}
                  onPress={handlePickFile}
                  activeOpacity={0.7}
                >
                  <Upload size={40} color={colors.muted} />
                  <Text style={[styles.uploadTitle, { color: colors.text }]}>
                    {selectedFile ? selectedFile.name : 'Tap to select PDF'}
                  </Text>
                  <Text style={[styles.uploadSub, { color: colors.muted }]}>
                    {selectedFile ? 'Tap again to change file' : 'PDF schedule documents only'}
                  </Text>
                </TouchableOpacity>

                {selectedFile && (
                  <TouchableOpacity
                    style={[styles.parseBtn, { backgroundColor: isParsing ? colors.border : colors.primary }]}
                    onPress={handleParsePdf}
                    disabled={isParsing}
                  >
                    {isParsing ? <ActivityIndicator size="small" color="#fff" /> : <FileText size={16} color="#fff" />}
                    <Text style={styles.parseBtnText}>{isParsing ? 'Processing…' : 'Start Extraction'}</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity onPress={() => { setAddMode('choice'); setSelectedFile(null); }} style={styles.backBtn}>
                  <Text style={[styles.backBtnText, { color: colors.muted }]}>← Back</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Manual Create Screen */}
            {addMode === 'manual' && (
              <View>
                <Text style={[styles.formLabel, { color: colors.muted }]}>Block ID *</Text>
                <TextInput
                  style={[styles.formInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
                  value={manualForm.blockId}
                  onChangeText={t => setManualForm(f => ({ ...f, blockId: t }))}
                  placeholder="e.g. BLK-FR-001"
                  placeholderTextColor={colors.muted}
                />

                <Text style={[styles.formLabel, { color: colors.muted }]}>Semester</Text>
                <View style={styles.filterRow}>
                  {['Fall 2025', 'Spring 2026'].map(s => (
                    <TouchableOpacity
                      key={s}
                      style={[styles.semFilterBtn, manualForm.semester === s && { backgroundColor: '#6366f1' }]}
                      onPress={() => setManualForm(f => ({ ...f, semester: s }))}
                    >
                      <Text style={[styles.filterText, { color: manualForm.semester === s ? '#fff' : colors.muted }]}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.formLabel, { color: colors.muted }]}>Total Credits</Text>
                <TextInput
                  style={[styles.formInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
                  value={String(manualForm.totalCredits)}
                  onChangeText={t => setManualForm(f => ({ ...f, totalCredits: parseInt(t) || 0 }))}
                  keyboardType="number-pad"
                />

                <TouchableOpacity
                  style={[styles.parseBtn, { backgroundColor: savingManual ? colors.border : colors.primary, marginTop: 24 }]}
                  onPress={handleManualCreate}
                  disabled={savingManual}
                >
                  {savingManual ? <ActivityIndicator size="small" color="#fff" /> : null}
                  <Text style={styles.parseBtnText}>{savingManual ? 'Creating…' : 'Create Block'}</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setAddMode('choice')} style={styles.backBtn}>
                  <Text style={[styles.backBtnText, { color: colors.muted }]}>← Back</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* ── Edit Block Modal ─────────────────────────────────────────── */}
      <Modal visible={!!editBlock} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setEditBlock(null)}>
              <X size={22} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text, marginLeft: 12 }]}>Edit Block</Text>
          </View>

          <ScrollView contentContainerStyle={styles.modalScroll}>
            <Text style={[styles.formLabel, { color: colors.muted }]}>Block ID</Text>
            <TextInput
              style={[styles.formInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              value={editForm.blockId}
              onChangeText={t => setEditForm(f => ({ ...f, blockId: t }))}
              placeholder="e.g. BLK-FR-001"
              placeholderTextColor={colors.muted}
            />

            <Text style={[styles.formLabel, { color: colors.muted }]}>Semester</Text>
            <View style={styles.filterRow}>
              {['Fall 2025', 'Spring 2026'].map(s => (
                <TouchableOpacity
                  key={s}
                  style={[styles.semFilterBtn, editForm.semester === s && { backgroundColor: '#6366f1' }]}
                  onPress={() => setEditForm(f => ({ ...f, semester: s }))}
                >
                  <Text style={[styles.filterText, { color: editForm.semester === s ? '#fff' : colors.muted }]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.formLabel, { color: colors.muted }]}>Total Credits</Text>
            <TextInput
              style={[styles.formInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              value={String(editForm.totalCredits)}
              onChangeText={t => setEditForm(f => ({ ...f, totalCredits: parseInt(t) || 0 }))}
              keyboardType="number-pad"
            />

            <TouchableOpacity
              style={[styles.parseBtn, { backgroundColor: savingEdit ? colors.border : colors.primary, marginTop: 24 }]}
              onPress={handleSaveEdit}
              disabled={savingEdit}
            >
              {savingEdit ? <ActivityIndicator size="small" color="#fff" /> : null}
              <Text style={styles.parseBtnText}>{savingEdit ? 'Saving…' : 'Save Changes'}</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  headerIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 1 },
  addBtn: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 12, marginTop: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  filtersContainer: { paddingHorizontal: 12, paddingTop: 8, gap: 6 },
  filterRow: { flexDirection: 'row', gap: 6 },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  semFilterBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  filterText: { fontSize: 12, fontWeight: '600' },
  list: { padding: 12, paddingBottom: 32 },
  blockCard: { borderRadius: 14, borderWidth: 1, marginBottom: 10, overflow: 'hidden' },
  blockHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 8 },
  blockTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  blockId: { fontSize: 15, fontWeight: '700' },
  semBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  semText: { fontSize: 11, fontWeight: '600' },
  blockMeta: { flexDirection: 'row', gap: 4, marginTop: 4 },
  metaText: { fontSize: 12 },
  coursesList: { borderTopWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  courseItem: { paddingVertical: 6 },
  courseMain: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  courseCode: { fontSize: 12, fontWeight: '700', width: 65 },
  courseName: { flex: 1, fontSize: 13 },
  courseDetail: { flexDirection: 'row', marginTop: 2 },
  courseInfo: { fontSize: 11 },
  // Modal styles
  modalScroll: { padding: 20, paddingBottom: 40 },
  choiceContainer: { flexDirection: 'row', gap: 16 },
  choiceCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 24, alignItems: 'center', gap: 12 },
  choiceIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  choiceTitle: { fontSize: 16, fontWeight: '700' },
  choiceSub: { fontSize: 12, textAlign: 'center' },
  aiContainer: { alignItems: 'center', gap: 20 },
  uploadZone: { width: '100%', borderWidth: 2, borderStyle: 'dashed', borderRadius: 20, padding: 40, alignItems: 'center', gap: 12 },
  uploadTitle: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
  uploadSub: { fontSize: 12, textAlign: 'center' },
  parseBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, width: '100%' },
  parseBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  backBtn: { alignSelf: 'center', paddingVertical: 12, marginTop: 8 },
  backBtnText: { fontSize: 14 },
  formLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: 16 },
  formInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
});
