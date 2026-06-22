import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  ActivityIndicator, RefreshControl, Modal, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, Search, X, ChevronRight, GraduationCap, Menu, ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { adminApi } from '../../services/api/adminApi';
import type { AdminStudentSummary, AdminStudentDetail } from '../../services/api/types/admin.types';
import { AdminDrawerModal } from '../../components/navigation/AdminDrawerModal';
import { useNavigation } from '@react-navigation/native';

export default function AdminStudentsScreen() {
  const { colors } = useTheme();
  const [students, setStudents] = useState<AdminStudentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<AdminStudentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const navigation = useNavigation<any>();

  const load = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    try {
      const data = await adminApi.getStudents(search || undefined);
      setStudents(data);
    } catch (e: any) {
      console.error('Failed to load students:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    setShowDetail(true);
    try {
      const d = await adminApi.getStudent(id);
      setDetail(d);
    } catch (e: any) {
      console.error('Failed to load student detail:', e);
    } finally {
      setDetailLoading(false);
    }
  };

  const renderStudent = ({ item }: { item: AdminStudentSummary }) => (
    <TouchableOpacity
      style={[styles.studentRow, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => openDetail(item.id)}
      activeOpacity={0.7}
    >
      <View style={[styles.avatar, { backgroundColor: colors.primary + '18' }]}>
        <Text style={[styles.avatarText, { color: colors.primary }]}>
          {(item.name || '?').charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.studentName, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
        <Text style={[styles.studentEmail, { color: colors.muted }]} numberOfLines={1}>{item.email}</Text>
        <View style={styles.tagRow}>
          <View style={[styles.tag, { backgroundColor: '#3b82f618' }]}>
            <Text style={[styles.tagText, { color: '#3b82f6' }]}>GPA {item.cumulativeGpa?.toFixed(2)}</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: '#22c55e18' }]}>
            <Text style={[styles.tagText, { color: '#22c55e' }]}>{item.totalCredits} cr</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: '#f59e0b18' }]}>
            <Text style={[styles.tagText, { color: '#f59e0b' }]}>{item.totalCourses} courses</Text>
          </View>
        </View>
      </View>
      <ChevronRight size={16} color={colors.muted} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={[styles.headerIcon, { backgroundColor: colors.primary + '18' }]}>
          <Users size={18} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Students</Text>
          <Text style={[styles.headerSub, { color: colors.muted }]}>{students.length} registered</Text>
        </View>
        <TouchableOpacity onPress={() => setDrawerVisible(true)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Menu size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Search size={16} color={colors.muted} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search by name or email…"
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          onSubmitEditing={() => load()}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => { setSearch(''); }}>
            <X size={16} color={colors.muted} />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={students}
          keyExtractor={item => item.id}
          renderItem={renderStudent}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: colors.muted, fontSize: 14 }}>No students found</Text>
            </View>
          }
        />
      )}

      {/* Detail Modal */}
      <Modal visible={showDetail} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => { setShowDetail(false); setDetail(null); }}>
              <X size={22} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text, marginLeft: 12 }]}>Student Detail</Text>
          </View>
          {detailLoading || !detail ? (
            <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
          ) : (
            <ScrollView contentContainerStyle={styles.detailScroll}>
              <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.detailName, { color: colors.text }]}>{detail.name}</Text>
                <Text style={[styles.detailEmail, { color: colors.muted }]}>{detail.email}</Text>
                <View style={styles.detailStats}>
                  <View style={styles.detailStat}>
                    <Text style={[styles.detailStatVal, { color: colors.text }]}>{detail.education.totalCredits}</Text>
                    <Text style={[styles.detailStatLabel, { color: colors.muted }]}>Credits</Text>
                  </View>
                  <View style={styles.detailStat}>
                    <Text style={[styles.detailStatVal, { color: colors.text }]}>{detail.education.numSemesters}</Text>
                    <Text style={[styles.detailStatLabel, { color: colors.muted }]}>Semesters</Text>
                  </View>
                </View>
              </View>

              {detail.education.semesters.map((sem, idx) => (
                <View key={idx} style={[styles.semCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.semHeader}>
                    <GraduationCap size={16} color={colors.primary} />
                    <Text style={[styles.semTerm, { color: colors.text }]}>{sem.term}</Text>
                    <Text style={[styles.semGpa, { color: colors.muted }]}>GPA {sem.semesterGpa?.toFixed(2)}</Text>
                  </View>
                  {sem.courses.map((c, ci) => (
                    <View key={ci} style={styles.courseRow}>
                      <Text style={[styles.courseCode, { color: colors.primary }]}>{c.courseId}</Text>
                      <Text style={[styles.courseName, { color: colors.text }]} numberOfLines={1}>{c.courseName}</Text>
                      <Text style={[styles.courseGrade, { color: colors.muted }]}>{c.grade}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
          )}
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
  searchWrap: { flexDirection: 'row', alignItems: 'center', margin: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  list: { padding: 12, paddingBottom: 32 },
  studentRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10, gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '700' },
  studentName: { fontSize: 15, fontWeight: '600' },
  studentEmail: { fontSize: 12, marginTop: 2 },
  tagRow: { flexDirection: 'row', gap: 6, marginTop: 6 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  tagText: { fontSize: 11, fontWeight: '600' },
  detailScroll: { padding: 16, paddingBottom: 40 },
  detailCard: { borderRadius: 14, borderWidth: 1, padding: 20, alignItems: 'center', marginBottom: 16 },
  detailName: { fontSize: 20, fontWeight: '700' },
  detailEmail: { fontSize: 13, marginTop: 4 },
  detailStats: { flexDirection: 'row', gap: 32, marginTop: 16 },
  detailStat: { alignItems: 'center' },
  detailStatVal: { fontSize: 22, fontWeight: '700' },
  detailStatLabel: { fontSize: 11, marginTop: 2 },
  semCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12 },
  semHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  semTerm: { fontSize: 14, fontWeight: '600', flex: 1 },
  semGpa: { fontSize: 12 },
  courseRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5 },
  courseCode: { fontSize: 12, fontWeight: '600', width: 70 },
  courseName: { flex: 1, fontSize: 13 },
  courseGrade: { fontSize: 13, fontWeight: '600', width: 30, textAlign: 'right' },
});
