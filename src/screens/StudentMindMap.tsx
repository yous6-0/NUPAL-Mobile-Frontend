
import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { ArrowLeft, ArrowRight, Brain, Layers, GitBranch, Briefcase } from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../auth/AuthContext';
import { MindMapGraph } from '../components/MindMap/MindMapGraph';
import { calculatePersonalLayout, calculateTrackLayout, MapNode, MapEdge } from '../utils/mindMapLayout';
// import { TRACKS_DATA } from '../data/tracks'; // Removing static import for lazy loading

type ViewMode = 'hub' | 'map';
type MapType = 'personal' | 'general' | 'media' | 'bigdata';

type ParamList = {
    StudentMindMap: {
        initialMap?: MapType;
        viewMode?: ViewMode;
    };
};

export default function StudentMindMap() {
    const { colors } = useTheme();
    const navigation = useNavigation();
    const route = useRoute<RouteProp<ParamList, 'StudentMindMap'>>();
    const { user } = useAuth();

    const [viewMode, setViewMode] = useState<ViewMode>('map');
    const [activeMap, setActiveMap] = useState<MapType>(route.params?.initialMap || 'personal');
    const [nodes, setNodes] = useState<MapNode[]>([]);
    const [edges, setEdges] = useState<MapEdge[]>([]);
    const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
    const [hasInitializedCollapse, setHasInitializedCollapse] = useState(false);
    const [loading, setLoading] = useState(false);
    const [mapDimensions, setMapDimensions] = useState({ width: 2000, height: 2000 });

    // Initialize collapse state only once when user data is available
    useEffect(() => {
        if (user?.studentData && activeMap === 'personal' && !hasInitializedCollapse) {
            const initialCollapsed = new Set<string>();
            const semesters = user.studentData.Education?.Semesters || [];
            semesters.forEach((semester: any, idx: number) => {
                const semId = `sem-${idx}`;
                initialCollapsed.add(semId);

                const semCourses = semester.Courses || [];
                semCourses.forEach((_: any, cIdx: number) => {
                    initialCollapsed.add(`course-${idx}-${cIdx}`);
                });
            });
            setCollapsedIds(initialCollapsed);
            setHasInitializedCollapse(true);
        }
    }, [user, activeMap, hasInitializedCollapse]);

    // Sync with Route Params
    useEffect(() => {
        if (route.params?.initialMap) {
            setActiveMap(route.params.initialMap);
        }
    }, [route.params]);

    // Load Map Data
    useEffect(() => {
        const updateGraphData = () => {
            if (activeMap === 'personal') {
                const { nodes: newNodes, edges: newEdges, bounds } = calculatePersonalLayout(user?.studentData, collapsedIds);
                setNodes(newNodes);
                setEdges(newEdges);
                setMapDimensions({ width: bounds.width, height: bounds.height });
                setLoading(false);
            } else {
                setLoading(true);
                import('../data/tracks').then(({ TRACKS_DATA }) => {
                    const trackData = TRACKS_DATA[activeMap];
                    const { nodes: newNodes, edges: newEdges, bounds } = calculateTrackLayout(trackData);
                    setNodes(newNodes);
                    setEdges(newEdges);
                    setMapDimensions({ width: bounds.width, height: bounds.height });
                    setLoading(false);
                });
            }
        };

        updateGraphData();
    }, [activeMap, collapsedIds, user]);

    const handleNodeClick = (nodeId: string) => {
        if (activeMap === 'personal') {
            let expanded = false;
            setCollapsedIds(prev => {
                const next = new Set(prev);
                if (next.has(nodeId)) {
                    next.delete(nodeId);
                    expanded = true;
                } else {
                    next.add(nodeId);
                    expanded = false;
                }
                return next;
            });
            return expanded;
        }
        return false;
    };

    const handleBack = () => {
        navigation.goBack();
    };

    // --- RENDER HELPERS ---

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity
                onPress={handleBack}
                style={styles.backButton}
            >
                <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
                {activeMap === 'personal' ? 'Academic Map' : 'Track Map'}
            </Text>
            <View style={{ width: 24 }} />
        </View>
    );

    // MEMOIZE the graph at the top level to comply with React's Rules of Hooks.
    const memoizedGraph = useMemo(() => {
        if (loading || nodes.length === 0) return null;
        return (
            <MindMapGraph
                key={activeMap}
                nodes={nodes}
                edges={edges}
                onNodeClick={handleNodeClick}
                width={mapDimensions.width}
                height={mapDimensions.height}
            />
        );
    }, [nodes, edges, mapDimensions, colors, loading, activeMap]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: '#F8FAFC' }]} edges={['top']}>
            {renderHeader()}

            <View style={{ flex: 1 }}>
                {activeMap !== 'personal' && (
                    <View style={styles.legendBar}>
                        <Text style={styles.legendText}>
                            {activeMap === 'general' ? 'General Track' : activeMap === 'media' ? 'Media Informatics' : 'Big Data'}
                        </Text>
                    </View>
                )}

                {loading ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color={colors.primary} />
                        <Text style={{ marginTop: 10, color: colors.muted }}>Constructing Map...</Text>
                    </View>
                ) : (
                    memoizedGraph
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    backButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: '#f1f5f9',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    content: {
        flex: 1,
    },
    section: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        marginBottom: 8,
    },
    sectionSubtitle: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 20,
    },
    personalCard: {
        backgroundColor: '#fff', // Dark slate blue
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    personalCardContent: {
        padding: 24,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    iconBox: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardTitle: {
        color: '#0f172a',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 4,
    },
    cardDesc: {
        color: '#64748b',
        fontSize: 13,
        lineHeight: 18,
    },
    actionButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#4F46E5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    grid: {
        gap: 16,
    },
    trackCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        overflow: 'hidden',
        elevation: 2,
    },
    trackHeader: {
        paddingVertical: 12,
        paddingHorizontal: 20,
    },
    trackTag: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
    },
    trackBody: {
        padding: 20,
    },
    trackTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: 8,
    },
    trackDesc: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 20,
        lineHeight: 20,
    },
    exploreRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    exploreText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#2563EB',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    legendBar: {
        position: 'absolute',
        top: 16,
        left: 16,
        zIndex: 10,
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    legendText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0f172a',
    }
});
