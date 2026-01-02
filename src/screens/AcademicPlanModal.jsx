import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ChevronRight, ChevronDown } from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';


const sampleTree = {
  id: 'root',
  title: "Sherif's Academy Map",
  children: [
    { id: 'fall2022', title: 'FALL_2022' },
    { id: 'sprg2023', title: 'SPRG_2023' },
    { id: 'fall2023', title: 'FALL_2023' },
    { id: 'sprg2024', title: 'SPRG_2024' },
    { id: 'fall2024', title: 'FALL_2024' },
    { id: 'sprg2025', title: 'SPRG_2025' },
    { id: 'fall2025', title: 'FALL_2025' },
    { id: 'sprg2026', title: 'SPRG_2026' },
  ],
};

export function AcademicPlanModal({ visible, onClose }) {
  const { colors } = useTheme();
  const [expandedNodes, setExpandedNodes] = useState({ root: true });

  const toggleNode = (id) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const renderNode = (node, level = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes[node.id];

    return (
      <View key={node.id} style={{ marginLeft: level * 20, marginVertical: 6 }}>
        <TouchableOpacity
          style={styles.nodeRow}
          onPress={() => hasChildren && toggleNode(node.id)}
          activeOpacity={hasChildren ? 0.6 : 1}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown size={16} color={colors.primary} />
            ) : (
              <ChevronRight size={16} color={colors.primary} />
            )
          ) : (
            <View style={{ width: 16 }} />
          )}

          <Text style={[styles.nodeText, { color: colors.text, marginLeft: 8 }]}>
            {node.title}
          </Text>
        </TouchableOpacity>

        {hasChildren &&
          isExpanded &&
          node.children.map((child) => renderNode(child, level + 1))}
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background , marginTop: 50}]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={{ padding: 12 }}>
            <ArrowLeft size={24} color={colors.primary} />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Academic Plan
          </Text>

          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {renderNode(sampleTree)}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nodeText: {
    fontSize: 16,
  },
});
