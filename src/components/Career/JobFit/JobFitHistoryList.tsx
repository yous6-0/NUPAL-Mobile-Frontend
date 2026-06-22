import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Target, Trash2, Clock } from 'lucide-react-native';
import type { JobFitHistoryItem } from '../../../services/api/types/resume.types';

interface Props {
  history: JobFitHistoryItem[];
  loading: boolean;
  onSelect: (item: JobFitHistoryItem) => void;
  onDelete: (id: string) => void;
}

export function JobFitHistoryList({ history, loading, onSelect, onDelete }: Props) {
  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Delete this job fit result?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(id) },
    ]);
  };

  const fmt = (d: string) => {
    try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
    catch { return d; }
  };

  const scoreColor = (s: number) => s >= 75 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444';

  if (loading) {
    return (
      <View style={st.loading}><ActivityIndicator size="small" color="#3b82f6" /><Text style={st.loadingT}>Loading...</Text></View>
    );
  }
  if (history.length === 0) return null;

  return (
    <View style={st.container}>
      <Text style={st.title}>Recent Job Fit Analyses</Text>
      <FlatList
        data={history}
        keyExtractor={(i) => i.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={st.row} onPress={() => onSelect(item)} activeOpacity={0.7}>
            <View style={st.icon}><Target size={18} color="#3b82f6" /></View>
            <View style={st.info}>
              <Text style={st.name} numberOfLines={1}>{item.jobTitle || 'Job Fit Analysis'}</Text>
              <View style={st.meta}>
                {item.companyName && <Text style={st.metaT}>{item.companyName}</Text>}
                <Clock size={11} color="#94a3b8" />
                <Text style={st.metaT}>{fmt(item.analyzedAt)}</Text>
              </View>
            </View>
            <View style={[st.scoreBadge, { backgroundColor: scoreColor(item.overallScore) + '20' }]}>
              <Text style={[st.scoreT, { color: scoreColor(item.overallScore) }]}>{item.overallScore}%</Text>
            </View>
            <TouchableOpacity style={st.del} onPress={() => handleDelete(item.id)} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Trash2 size={16} color="#ef4444" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const st = StyleSheet.create({
  container: { marginTop: 20 },
  title: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16, justifyContent: 'center' },
  loadingT: { fontSize: 13, color: '#94a3b8' },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#f1f5f9', gap: 10 },
  icon: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  metaT: { fontSize: 11, color: '#94a3b8' },
  scoreBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  scoreT: { fontSize: 13, fontWeight: '700' },
  del: { padding: 6 },
});
