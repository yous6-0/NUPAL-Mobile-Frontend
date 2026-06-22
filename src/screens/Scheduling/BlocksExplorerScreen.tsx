import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { Search, Calendar } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { BlockCard } from '../../components/Scheduling/BlockCard';
import { schedulingApi } from '../../services/api/schedulingApi';
import { Block } from '../../types/scheduling';

const LEVELS = ['ALL', 'FR', 'SO', 'JR', 'SR'] as const;
const BLOCKS_PER_PAGE = 9;

// Detect level from block ID — mirrors web's regex pattern
function blockMatchesLevel(blockId: string, level: string): boolean {
    if (level === 'ALL') return true;
    const pattern = new RegExp(`(^|[-_ ])${level}([-_ ]|$)`, 'i');
    return pattern.test(blockId.toUpperCase());
}

export default function BlocksExplorerScreen() {
    const { colors } = useTheme();
    const [query, setQuery] = useState('');
    const [blocks, setBlocks] = useState<Block[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [levelTab, setLevelTab] = useState<typeof LEVELS[number]>('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [activeSemester, setActiveSemester] = useState<string | null>(null);

    // Load blocks and active semester once on mount — no re-fetch on tab change
    useEffect(() => {
        setLoading(true);
        Promise.all([
            schedulingApi.getBlocks(),
            schedulingApi.getActiveSemester().catch(() => null),
        ])
            .then(([blks, sem]) => {
                setBlocks(blks);
                if (sem) setActiveSemester(sem);
            })
            .catch(e => {
                console.warn('Failed to load blocks:', e);
                setError('Could not load blocks. Please check your connection.');
            })
            .finally(() => setLoading(false));
    }, []);

    // Client-side filter — level tabs switch instantly, no extra API call needed
    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();
        let list = blocks;

        if (levelTab !== 'ALL') {
            list = list.filter(b => blockMatchesLevel(b.blockId, levelTab));
        }

        if (!q) return list;
        return list.filter(b =>
            b.blockId.toLowerCase().includes(q) ||
            b.courses.some(c => c.courseName.toLowerCase().includes(q))
        );
    }, [query, blocks, levelTab]);

    // Reset to page 1 when filters change
    useEffect(() => { setCurrentPage(1); }, [levelTab, query]);

    const totalPages = Math.ceil(filtered.length / BLOCKS_PER_PAGE);
    const paginated = useMemo(() => {
        const start = (currentPage - 1) * BLOCKS_PER_PAGE;
        return filtered.slice(start, start + BLOCKS_PER_PAGE);
    }, [filtered, currentPage]);

    const toBlockCardItem = useCallback((b: Block) => ({
        blockId: b.blockId,
        totalCredits: b.totalCredits,
        courses: b.courses.map(c => ({
            courseId: c.courseId,
            courseName: c.courseName,
            instructor: c.instructor,
            day: c.day as any,
            start: c.start,
            end: c.end,
            room: c.room,
            section: c.section,
            subtype: c.subtype,
            color: c.color,
        })),
    }), []);

    const renderItem = useCallback(({ item }: { item: Block }) => (
        <BlockCard block={toBlockCardItem(item)} />
    ), [toBlockCardItem]);

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>

            {/* Search + semester badge */}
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
                <View style={styles.metaRow}>
                    <Text style={[styles.countText, { color: colors.muted }]}>
                        {loading ? 'Loading…' : `${filtered.length} block${filtered.length !== 1 ? 's' : ''} available`}
                    </Text>
                    {activeSemester && (
                        <View style={[styles.semBadge, { backgroundColor: colors.primary + '18' }]}>
                            <Calendar size={11} color={colors.primary} />
                            <Text style={[styles.semText, { color: colors.primary }]}>{activeSemester}</Text>
                        </View>
                    )}
                </View>
            </View>

            {/* Level Tabs — always fully visible regardless of loading state */}
            <View style={[styles.tabsContainer, { borderBottomColor: colors.border }]}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsContent}
                >
                {LEVELS.map(lvl => (
                    <TouchableOpacity
                        key={lvl}
                        style={[
                            styles.tab,
                            levelTab === lvl && { backgroundColor: colors.primary },
                        ]}
                        onPress={() => setLevelTab(lvl)}
                    >
                        <Text style={[styles.tabText, { color: levelTab === lvl ? '#fff' : colors.muted }]}>
                            {lvl === 'ALL' ? 'All' : lvl}
                        </Text>
                    </TouchableOpacity>
                ))}
                </ScrollView>
            </View>

            {/* Error state */}
            {!loading && error && (
                <View style={styles.center}>
                    <Text style={[styles.emptyText, { color: colors.muted }]}>{error}</Text>
                </View>
            )}

            {/* Block list */}
            {!loading && !error && (
                <FlatList
                    data={paginated}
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
                    ListFooterComponent={totalPages > 1 ? (
                        <View style={styles.paginationRow}>
                            <TouchableOpacity
                                style={[styles.pageBtn, { borderColor: colors.border, opacity: currentPage === 1 ? 0.4 : 1 }]}
                                onPress={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                            >
                                <Text style={[styles.pageBtnText, { color: colors.text }]}>‹ Prev</Text>
                            </TouchableOpacity>
                            <Text style={[styles.pageInfo, { color: colors.muted }]}>
                                {currentPage} / {totalPages}
                            </Text>
                            <TouchableOpacity
                                style={[styles.pageBtn, { borderColor: colors.border, opacity: currentPage === totalPages ? 0.4 : 1 }]}
                                onPress={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                            >
                                <Text style={[styles.pageBtnText, { color: colors.text }]}>Next ›</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null}
                />
            )}

            {/*
             * Loading overlay — floats above content using absoluteFillObject so
             * it never collapses the tabs row or shifts the layout.
             */}
            {loading && (
                <View style={[styles.loadingOverlay, { backgroundColor: colors.background + 'CC' }]}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    searchWrapper: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 10,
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
    metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    countText: { fontSize: 12, fontWeight: '500' },
    semBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    semText: { fontSize: 11, fontWeight: '600' },
    tabsContainer: { borderBottomWidth: 1, paddingVertical: 14 },
    tabsContent: { paddingHorizontal: 12, gap: 6, alignItems: 'center' },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: 'transparent',
    },
    tabText: { fontSize: 13, fontWeight: '600' },
    list: { padding: 16, paddingBottom: 32 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 60 },
    empty: { marginTop: 60, alignItems: 'center' },
    emptyText: { fontSize: 15 },
    paginationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        paddingVertical: 12,
    },
    pageBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1,
    },
    pageBtnText: { fontSize: 14, fontWeight: '600' },
    pageInfo: { fontSize: 13, fontWeight: '500' },

    // Floats over everything — tabs and search are never pushed/clipped
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
});
