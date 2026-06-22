import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Upload, FileText, CheckCircle } from 'lucide-react-native';

// expo-document-picker
import * as DocumentPicker from 'expo-document-picker';

interface ResumeUploadCardProps {
  onFilePicked: (uri: string, fileName: string, mimeType: string) => void;
  loading: boolean;
}

export function ResumeUploadCard({ onFilePicked, loading }: ResumeUploadCardProps) {
  const [pickedName, setPickedName] = useState<string | null>(null);

  const handlePick = async () => {
    if (loading) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        const uri = file.uri;
        const name = file.name;
        const mime = file.mimeType || 'application/pdf';
        setPickedName(name);
        onFilePicked(uri, name, mime);
      }
    } catch (err: any) {
      console.error('Document picker error:', err);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, loading && styles.containerDisabled]}
      onPress={handlePick}
      disabled={loading}
      activeOpacity={0.7}
    >
      <View style={[styles.iconBox, loading && styles.iconBoxLoading]}>
        {loading ? (
          <ActivityIndicator size="large" color="#3b82f6" />
        ) : (
          <Upload size={32} color="#94a3b8" />
        )}
      </View>

      {loading ? (
        <View style={styles.textContainer}>
          <Text style={styles.loadingTitle}>Analyzing your resume...</Text>
          <Text style={styles.subtitle}>Extracting details. This may take a moment.</Text>
        </View>
      ) : (
        <View style={styles.textContainer}>
          <Text style={styles.title}>Tap to upload your CV / Resume</Text>
          <Text style={styles.subtitle}>PDF files only</Text>
          <View style={styles.badges}>
            <View style={styles.badge}>
              <CheckCircle size={12} color="#3b82f6" />
              <Text style={styles.badgeText}>Professional Parser</Text>
            </View>
            <View style={styles.badge}>
              <CheckCircle size={12} color="#3b82f6" />
              <Text style={styles.badgeText}>Verbatim Extraction</Text>
            </View>
          </View>
        </View>
      )}

      {pickedName && !loading && (
        <View style={styles.fileRow}>
          <FileText size={14} color="#64748b" />
          <Text style={styles.fileName} numberOfLines={1}>{pickedName}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
    padding: 28,
    alignItems: 'center',
    gap: 16,
  },
  containerDisabled: {
    opacity: 0.8,
  },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxLoading: {
    backgroundColor: '#eff6ff',
  },
  textContainer: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  loadingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
  },
  subtitle: {
    fontSize: 13,
    color: '#94a3b8',
  },
  badges: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  fileName: {
    fontSize: 12,
    color: '#64748b',
    maxWidth: 200,
  },
});
