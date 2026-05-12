import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { FileText, Trash2, Clock, User } from 'lucide-react-native';
import type { ResumeHistoryItem } from '../../../services/api/types/resume.types';

interface ResumeHistoryListProps {
  history: ResumeHistoryItem[];
  loading: boolean;
  onSelect: (item: ResumeHistoryItem) => void;
  onDelete: (id: string) => void;
}

export function ResumeHistoryList({ history, loading, onSelect, onDelete }: ResumeHistoryListProps) {
  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Analysis',
      'Are you sure you want to delete this resume analysis?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(id) },
      ],
    );
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  if (history.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recent Analyses</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => onSelect(item)} activeOpacity={0.7}>
            <View style={styles.iconBox}>
              <FileText size={18} color="#3b82f6" />
            </View>
            <View style={styles.info}>
              <Text style={styles.fileName} numberOfLines={1}>{item.fileName}</Text>
              <View style={styles.meta}>
                <Clock size={11} color="#94a3b8" />
                <Text style={styles.metaText}>{formatDate(item.analyzedAt)}</Text>
                {item.fullName && (
                  <>
                    <Text style={styles.metaDot}>·</Text>
                    <User size={11} color="#94a3b8" />
                    <Text style={styles.metaText}>{item.fullName}</Text>
                  </>
                )}
              </View>
            </View>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item.id)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Trash2 size={16} color="#ef4444" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 20 },
  title: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    justifyContent: 'center',
  },
  loadingText: { fontSize: 13, color: '#94a3b8' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  fileName: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  metaText: { fontSize: 11, color: '#94a3b8' },
  metaDot: { fontSize: 11, color: '#cbd5e1' },
  deleteBtn: { padding: 6 },
});
