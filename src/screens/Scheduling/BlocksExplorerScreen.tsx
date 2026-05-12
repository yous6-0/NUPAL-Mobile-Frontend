import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    ActivityIndicator,
} from 'react-native';
import { Search } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { BlockCard } from '../../components/Scheduling/BlockCard';
import { schedulingApi } from '../../services/api/schedulingApi';
import { Block } from '../../types/scheduling';

export default function BlocksExplorerScreen() {
    const { colors } = useTheme();
    const [query, setQuery] = useState('');
    const [blocks, setBlocks] = useState<Block[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Load blocks from backend on mount
    useEffect(() => {
        setLoading(true);
        schedulingApi.getBlocks()
            .then(setBlocks)
            .catch(e => {
                console.warn('Failed to load blocks:', e);
                setError('Could not load blocks. Please check your connection.');
            })
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();
        if (!q) return blocks;
        return blocks.filter(b =>
            b.blockId.toLowerCase().includes(q) ||
            b.courses.some(c => c.courseName.toLowerCase().includes(q))
        );
    }, [query, blocks]);

    // ── Map Block to the shape BlockCard expects ───────────────────────────
    const toBlockCardItem = useCallback((b: Block) => ({
        blockId:      b.blockId,
        totalCredits: b.totalCredits,
        courses:      b.courses.map(c => ({
            courseId:   c.courseId,
            courseName: c.courseName,
            instructor: c.instructor,
            day:        c.day as any,
            start:      c.start,
            end:        c.end,
            room:       c.room,
            section:    c.section,
            subtype:    c.subtype,
            color:      c.color,
        })),
    }), []);

    const renderItem = useCallback(({ item }: { item: Block }) => (
        <BlockCard block={toBlockCardItem(item)} />
    ), [toBlockCardItem]);

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Search bar */}
            <View style={[styles.searchWrapper, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                <View style={[styles.searchBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    <Search size={16} color={colors.muted} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text }]}
                        placeholder="Search block or course…"
                        placeholderTextColor={colors.muted}
                        value={query}
                        onChangeText={setQuery}
                    />
                </View>
                <Text style={[styles.countText, { color: colors.muted }]}>
                    {loading ? 'Loading…' : `${filtered.length} block${filtered.length !== 1 ? 's' : ''} available`}
                </Text>
            </View>

            {/* Loading */}
            {loading && (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            )}

            {/* Error */}
            {!loading && error && (
                <View style={styles.center}>
                    <Text style={[styles.emptyText, { color: colors.muted }]}>{error}</Text>
                </View>
            )}

            {/* Block list */}
            {!loading && !error && (
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => item.blockId}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    initialNumToRender={5}
                    maxToRenderPerBatch={4}
                    windowSize={7}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Text style={[styles.emptyText, { color: colors.muted }]}>No blocks match your search.</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    searchWrapper: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        gap: 8,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    searchInput: { flex: 1, fontSize: 14 },
    countText: { fontSize: 12, fontWeight: '500' },
    list: { padding: 16, paddingBottom: 32 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 60 },
    empty: { marginTop: 60, alignItems: 'center' },
    emptyText: { fontSize: 15 },
});
