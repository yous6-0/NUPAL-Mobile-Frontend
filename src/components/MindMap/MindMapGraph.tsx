import React, { useRef, memo, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import Svg, { Path } from 'react-native-svg';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { MapNode, MapEdge } from '../../utils/mindMapLayout';
import { ZoomableContainer, ZoomableHandle } from './ZoomableContainer';

interface MindMapGraphProps {
    nodes: MapNode[];
    edges: MapEdge[];
    onNodeClick: (nodeId: string) => boolean;
    width: number;
    height: number;
}

const sanitize = (val: number, fallback = 0) => {
    if (val === null || val === undefined || !Number.isFinite(val)) return fallback;
    return val;
};

const getEdgePath = (source: MapNode, target: MapNode) => {
    const x1 = sanitize(source.position.x + (150));
    const y1 = sanitize(source.position.y);
    const x2 = sanitize(target.position.x);
    const y2 = sanitize(target.position.y);

    const dist = Math.abs(x2 - x1);
    const cp1x = sanitize(x1 + dist * 0.4);
    const cp1y = sanitize(y1);
    const cp2x = sanitize(x2 - dist * 0.4);
    const cp2y = sanitize(y2);

    return `M${x1},${y1} C${cp1x},${cp1y} ${cp2x},${cp2y} ${x2},${y2}`;
};

const StaticNode = memo(({ node, isTrackNode, nodeWidth, nodeHeight, bgColor, borderColor, textColor, onNodeClick }: any) => {
    return (
        <Animated.View
            // Performance Fix: Use Layout Transitions for dynamic feeling without main thread overhead.
            // Damping increased (25 -> 35) and stiffness decreased (120 -> 50) for a "dynamic" slower expansion.
            layout={LinearTransition.springify().damping(35).stiffness(50)}
            style={[
                styles.nodeContainer,
                {
                    left: sanitize(node.position.x),
                    top: sanitize(node.position.y - (nodeHeight / 2)),
                    width: nodeWidth,
                    height: nodeHeight,
                    backgroundColor: bgColor,
                    borderColor: borderColor,
                    borderWidth: 2,
                    borderRadius: isTrackNode ? 12 : (node.data.level === 3 ? 8 : 25),
                },
            ]}
        >
            <TouchableOpacity
                onPress={() => onNodeClick(node.id)}
                style={styles.nodeTouchable}
                activeOpacity={0.7}
            >
                <Text style={[
                    styles.nodeLabel,
                    { color: textColor, fontSize: isTrackNode ? 11 : (node.data.level === 3 ? 10 : 12) }
                ]} numberOfLines={3}>
                    {node.data.label}
                </Text>
            </TouchableOpacity>
        </Animated.View>
    );
});

export const MindMapGraph: React.FC<MindMapGraphProps> = ({
    nodes,
    edges,
    onNodeClick,
    width,
    height
}) => {
    const zoomRef = useRef<ZoomableHandle>(null);

    // Helper function to calculate bounding box of nodes
    const calculateNodesBounds = (nodesToShow: MapNode[]) => {
        if (nodesToShow.length === 0) return null;

        // Node dimensions (match the ones in rendering logic)
        const getNodeDimensions = (node: MapNode) => {
            const isTrackNode = !node.data.isPersonal;
            const width = isTrackNode ? 180 : (node.data.level === 3 ? 100 : 160);
            const height = isTrackNode ? 80 : (node.data.level === 3 ? 40 : 50);
            return { width, height };
        };

        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;

        nodesToShow.forEach(node => {
            const dims = getNodeDimensions(node);
            const nodeLeft = node.position.x;
            const nodeTop = node.position.y - (dims.height / 2);
            const nodeRight = nodeLeft + dims.width;
            const nodeBottom = nodeTop + dims.height;

            minX = Math.min(minX, nodeLeft);
            minY = Math.min(minY, nodeTop);
            maxX = Math.max(maxX, nodeRight);
            maxY = Math.max(maxY, nodeBottom);
        });

        return { minX, minY, maxX, maxY };
    };

    // Calculate initial bounds for proper centering on first load
    const initialBounds = useMemo(() => {
        return calculateNodesBounds(nodes);
    }, [nodes]);

    const handleInternalNodeClick = (nodeId: string) => {
        const node = nodes.find(n => n.id === nodeId);
        // Call the parent handler and get if it was an expansion or collapse
        const wasExpanded = onNodeClick(nodeId);

        const currentZoom = zoomRef.current;
        if (node && currentZoom) {
            const isTrackNode = !node.data.isPersonal;

            // Wait for layout transition to complete for more precise centering (matching Reanimated duration)
            setTimeout(() => {
                if (isTrackNode) {
                    // TRACK MAP: Focus on the flow (Node + Prerequisites)
                    const prereqIds = edges.filter(e => e.target === nodeId).map(e => e.source);
                    const prereqNodes = nodes.filter(n => prereqIds.includes(n.id));

                    const nodesToShow = [node, ...prereqNodes];
                    const bounds = calculateNodesBounds(nodesToShow);

                    if (bounds) {
                        currentZoom.fitBounds(
                            bounds.minX,
                            bounds.minY,
                            bounds.maxX,
                            bounds.maxY,
                            0.12  // 12% padding for better context
                        );
                    }
                } else {
                    // PERSONAL MAP: Show parent + children with context
                    let nodesToShow: MapNode[] = [node];
                    let padding = 0.15; // Default padding

                    if (wasExpanded) {
                        // Get all children of this node
                        const childIds = edges.filter(e => e.source === nodeId).map(e => e.target);
                        const childNodes = nodes.filter(n => childIds.includes(n.id));
                        nodesToShow = [node, ...childNodes];

                        // Reduced padding for better context when expanding
                        padding = node.data.level === 1 ? 0.15 : 0.12;
                    } else {
                        // When collapsing, focus on the node with moderate padding
                        padding = 0.15;
                    }

                    const bounds = calculateNodesBounds(nodesToShow);

                    if (bounds) {
                        currentZoom.fitBounds(
                            bounds.minX,
                            bounds.minY,
                            bounds.maxX,
                            bounds.maxY,
                            padding
                        );
                    }
                }
            }, 500); // Increased delay to ensure layout completes (was 300ms)
        }
    };

    return (
        <ZoomableContainer ref={zoomRef} contentWidth={width} contentHeight={height} initialBounds={initialBounds}>
            <View style={{ width, height, backgroundColor: '#F8FAFC' }}>
                <Svg height={height} width={width} style={StyleSheet.absoluteFill}>
                    {edges.map((edge) => {
                        const s = nodes.find(n => n.id === edge.source);
                        const t = nodes.find(n => n.id === edge.target);
                        // Don't render edge if either node is hidden
                        if (!s || !t || s.hidden || t.hidden) return null;
                        return (
                            <Path
                                key={edge.id}
                                d={getEdgePath(s, t)}
                                stroke={edge.color || '#cbd5e1'}
                                strokeWidth={2}
                                fill="none"
                            />
                        );
                    })}
                </Svg>

                {nodes.filter(node => !node.hidden).map((node) => {
                    const isTrackNode = !node.data.isPersonal;
                    let bgColor = '#ffffff';
                    let borderColor = '#e2e8f0';
                    let textColor = '#1e293b';

                    if (isTrackNode && node.data.category) {
                        switch (node.data.category) {
                            case 'Math': bgColor = '#FCE7F3'; borderColor = '#FBCFE8'; textColor = '#A01B4D'; break;
                            case 'Core': bgColor = '#DBEAFE'; borderColor = '#BFDBFE'; textColor = '#1E40AF'; break;
                            case 'Systems': bgColor = '#DCFCE7'; borderColor = '#BBF7D0'; textColor = '#166534'; break;
                            case 'Track': bgColor = '#FEF3C7'; borderColor = '#FDE68A'; textColor = '#92400E'; break;
                            case 'Graphics': bgColor = '#F3F4F6'; borderColor = '#E5E7EB'; textColor = '#374151'; break;
                            case 'Senior': bgColor = '#FFEDD5'; borderColor = '#FED7AA'; textColor = '#9A3412'; break;
                            case 'English': bgColor = '#CFFAFE'; borderColor = '#A5F3FC'; textColor = '#0891B2'; break;
                            case 'Huma': bgColor = '#F0F9FF'; borderColor = '#E0F2FE'; textColor = '#0369A1'; break;
                            case 'SSCI': bgColor = '#F3E8FF'; borderColor = '#E9D5FF'; textColor = '#7E22CE'; break;
                        }
                    } else if (!isTrackNode) {
                        switch (node.data.level) {
                            case 0: bgColor = '#4F46E5'; borderColor = '#4338ca'; textColor = '#ffffff'; break;
                            case 1: bgColor = '#D1D9FF'; borderColor = '#BCC6FF'; textColor = '#1E293B'; break;
                            case 2: bgColor = '#E7F7F0'; borderColor = '#D1EEDD'; textColor = '#1E293B'; break;
                            case 3: bgColor = '#ffffff'; borderColor = '#ecfdf5'; textColor = '#047857'; break;
                        }
                    }

                    const nodeWidth = isTrackNode ? 180 : (node.data.level === 3 ? 100 : 160);
                    const nodeHeight = isTrackNode ? 80 : (node.data.level === 3 ? 40 : 50);

                    return (
                        <StaticNode
                            key={node.id}
                            node={node}
                            isTrackNode={isTrackNode}
                            nodeWidth={nodeWidth}
                            nodeHeight={nodeHeight}
                            bgColor={bgColor}
                            borderColor={borderColor}
                            textColor={textColor}
                            onNodeClick={handleInternalNodeClick}
                        />
                    );
                })}
            </View>
        </ZoomableContainer>
    );
};

const styles = StyleSheet.create({
    nodeContainer: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    nodeLabel: {
        textAlign: 'center',
        fontWeight: '700',
    },
    nodeTouchable: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
    }
});
