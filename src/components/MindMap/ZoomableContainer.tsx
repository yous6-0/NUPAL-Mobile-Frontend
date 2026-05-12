import React, { useEffect, forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, View, Dimensions, Platform } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    withDecay,
    cancelAnimation,
    runOnJS,
    Easing,
} from 'react-native-reanimated';

interface ZoomableContainerProps {
    children: React.ReactNode;
    contentWidth: number;
    contentHeight: number;
    initialBounds?: { minX: number; minY: number; maxX: number; maxY: number } | null;
}

export interface ZoomableHandle {
    focusOn: (x: number, y: number, targetScale?: number) => void;
    fitBounds: (minX: number, minY: number, maxX: number, maxY: number, paddingPercent?: number) => void;
    reset: () => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// STABILITY CONSTANTS
const SAFE_SCALE_MIN = 0.15;
const SAFE_SCALE_MAX = 6.0;

const SPRING_CONFIG = {
    damping: 25,
    stiffness: 120,
    mass: 1,
    overshootClamping: true,
    restDisplacementThreshold: 0.1,
    restSpeedThreshold: 10,
};

/**
 * DEFENSIVE HELPER: Prevents NaN/Infinity from reaching the native thread
 */
const sanitize = (val: number, fallback = 0) => {
    'worklet';
    if (val === null || val === undefined || !Number.isFinite(val)) return fallback;
    return val;
};

export const ZoomableContainer = forwardRef<ZoomableHandle, ZoomableContainerProps>(({
    children,
    contentWidth,
    contentHeight,
    initialBounds,
}, ref) => {
    const scale = useSharedValue(1);
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);

    const startScale = useSharedValue(1);
    const startX = useSharedValue(0);
    const startY = useSharedValue(0);

    const fitToScreen = () => {
        'worklet';

        // If we have initial bounds, use them instead of full canvas
        if (initialBounds) {
            const boundsWidth = initialBounds.maxX - initialBounds.minX;
            const boundsHeight = initialBounds.maxY - initialBounds.minY;

            const paddingPercent = 0.05;  // 5% padding for more zoomed-in initial view
            const paddingX = SCREEN_WIDTH * paddingPercent;
            const paddingY = SCREEN_HEIGHT * paddingPercent;
            const availableWidth = SCREEN_WIDTH - (2 * paddingX);
            const availableHeight = SCREEN_HEIGHT - (2 * paddingY);

            const scaleX = availableWidth / boundsWidth;
            const scaleY = availableHeight / boundsHeight;
            const finalScale = Math.max(SAFE_SCALE_MIN, Math.min(Math.min(scaleX, scaleY), SAFE_SCALE_MAX));

            const boundsCenterX = (initialBounds.minX + initialBounds.maxX) / 2;
            const boundsCenterY = (initialBounds.minY + initialBounds.maxY) / 2;

            // Center the bounds in the viewport
            const targetX = (SCREEN_WIDTH / 2) - (boundsCenterX * finalScale);
            const targetY = (SCREEN_HEIGHT / 2) - (boundsCenterY * finalScale);

            const config = { duration: 800, easing: Easing.out(Easing.exp) };
            scale.value = withTiming(finalScale, config);
            translateX.value = withTiming(sanitize(targetX), config);
            translateY.value = withTiming(sanitize(targetY), config);
        } else {
            // Fallback to old behavior
            const w = sanitize(contentWidth, 100);
            const h = sanitize(contentHeight, 100);

            const scaleX = (SCREEN_WIDTH * 0.9) / w;
            const scaleY = (SCREEN_HEIGHT * 0.9) / h;
            const finalScale = Math.min(1.5, Math.max(SAFE_SCALE_MIN, Math.min(scaleX, scaleY)));

            const targetX = (SCREEN_WIDTH - w * finalScale) / 2;
            const targetY = (SCREEN_HEIGHT - h * finalScale) / 2;

            const config = { duration: 600, easing: Easing.out(Easing.exp) };
            scale.value = withTiming(finalScale, config);
            translateX.value = withTiming(targetX, config);
            translateY.value = withTiming(targetY, config);
        }
    };

    const applyPhysics = () => {
        'worklet';
        const s = Math.max(SAFE_SCALE_MIN, sanitize(scale.value, 1));
        const scaledWidth = contentWidth * s;
        const scaledHeight = contentHeight * s;

        let targetX = translateX.value;
        let targetY = translateY.value;

        // X-Axis Boundary logic
        if (scaledWidth < SCREEN_WIDTH) {
            targetX = (SCREEN_WIDTH - scaledWidth) / 2;
        } else {
            const margin = 120;  // Softer bounds for better feel
            const minX = SCREEN_WIDTH - scaledWidth - margin;
            const maxX = margin;
            if (translateX.value < minX) targetX = minX;
            else if (translateX.value > maxX) targetX = maxX;
        }

        // Y-Axis Boundary logic
        if (scaledHeight < SCREEN_HEIGHT) {
            targetY = (SCREEN_HEIGHT - scaledHeight) / 2;
        } else {
            const margin = 120;  // Softer bounds for better feel
            const minY = SCREEN_HEIGHT - scaledHeight - margin;
            const maxY = margin;
            if (translateY.value < minY) targetY = minY;
            else if (translateY.value > maxY) targetY = maxY;
        }

        translateX.value = withSpring(sanitize(targetX), SPRING_CONFIG);
        translateY.value = withSpring(sanitize(targetY), SPRING_CONFIG);
    };

    useImperativeHandle(ref, () => ({
        focusOn: (x, y, zoomFactor = 1.15) => {
            'worklet';
            cancelAnimation(scale);
            cancelAnimation(translateX);
            cancelAnimation(translateY);

            // Relative zoom - multiply current scale by factor
            const currentScale = Math.max(SAFE_SCALE_MIN, scale.value);
            const targetScale = Math.min(
                SAFE_SCALE_MAX,
                Math.max(SAFE_SCALE_MIN, currentScale * zoomFactor)
            );

            // Center the point in the viewport
            const targetX = (SCREEN_WIDTH / 2) - (sanitize(x) * targetScale);
            const targetY = (SCREEN_HEIGHT / 2) - (sanitize(y) * targetScale);

            scale.value = withSpring(targetScale, SPRING_CONFIG);
            translateX.value = withSpring(sanitize(targetX), SPRING_CONFIG);
            translateY.value = withSpring(sanitize(targetY), SPRING_CONFIG);
        },
        fitBounds: (minX, minY, maxX, maxY, paddingPercent = 0.12) => {
            'worklet';
            cancelAnimation(scale);
            cancelAnimation(translateX);
            cancelAnimation(translateY);

            const boundsWidth = maxX - minX;
            const boundsHeight = maxY - minY;

            // Simpler padding calculation
            const availableWidth = SCREEN_WIDTH * (1 - paddingPercent);
            const availableHeight = SCREEN_HEIGHT * (1 - paddingPercent);

            const scaleX = availableWidth / boundsWidth;
            const scaleY = availableHeight / boundsHeight;
            const targetScale = Math.max(SAFE_SCALE_MIN, Math.min(Math.min(scaleX, scaleY), SAFE_SCALE_MAX));

            // Calculate center of bounds
            const centerX = (minX + maxX) / 2;
            const centerY = (minY + maxY) / 2;

            // Center the bounds in the viewport
            const targetX = (SCREEN_WIDTH / 2) - (centerX * targetScale);
            const targetY = (SCREEN_HEIGHT / 2) - (centerY * targetScale);

            scale.value = withSpring(targetScale, SPRING_CONFIG);
            translateX.value = withSpring(targetX, SPRING_CONFIG);
            translateY.value = withSpring(targetY, SPRING_CONFIG);
        },
        reset: () => fitToScreen()
    }));

    useEffect(() => {
        // Only auto-fit if we haven't set a position yet (initial load)
        if (contentWidth > 0 && contentHeight > 0 && scale.value === 1 && translateX.value === 0) {
            fitToScreen();
        }
    }, [contentWidth, contentHeight, initialBounds]);

    const pinch = Gesture.Pinch()
        .onStart(() => {
            cancelAnimation(scale);
            cancelAnimation(translateX);
            cancelAnimation(translateY);
            startScale.value = Math.max(SAFE_SCALE_MIN, sanitize(scale.value, 1));
            startX.value = sanitize(translateX.value, 0);
            startY.value = sanitize(translateY.value, 0);
        })
        .onUpdate((e) => {
            const newScale = Math.max(SAFE_SCALE_MIN, Math.min(startScale.value * sanitize(e.scale, 1), SAFE_SCALE_MAX));
            scale.value = newScale;

            const focalX = sanitize(e.focalX, SCREEN_WIDTH / 2);
            const focalY = sanitize(e.focalY, SCREEN_HEIGHT / 2);

            // CRITICAL FIX: Ensure startScale is never 0 to avoid Infinity ratio
            const safeStartScale = Math.max(SAFE_SCALE_MIN, startScale.value);
            const ratio = newScale / safeStartScale;

            translateX.value = focalX - (focalX - startX.value) * ratio;
            translateY.value = focalY - (focalY - startY.value) * ratio;
        })
        .onFinalize(() => {
            applyPhysics();
        });

    const pan = Gesture.Pan()
        .averageTouches(true)
        .onStart(() => {
            cancelAnimation(translateX);
            cancelAnimation(translateY);
            startX.value = sanitize(translateX.value, 0);
            startY.value = sanitize(translateY.value, 0);
        })
        .onUpdate((e) => {
            translateX.value = startX.value + sanitize(e.translationX, 0);
            translateY.value = startY.value + sanitize(e.translationY, 0);
        })
        .onEnd((e) => {
            // Direct physics snap - no decay for mind map feel
            applyPhysics();
        });

    const animatedStyle = useAnimatedStyle(() => {
        const s = Math.max(SAFE_SCALE_MIN, sanitize(scale.value, 1));
        const tx = sanitize(translateX.value, 0);
        const ty = sanitize(translateY.value, 0);

        // Center offset is needed for proper pinch gesture scaling
        // But focus/fitBounds methods already account for this in their math
        const centerOffsetX = (sanitize(contentWidth) / 2) * (s - 1);
        const centerOffsetY = (sanitize(contentHeight) / 2) * (s - 1);

        return {
            transform: [
                { translateX: tx + centerOffsetX },
                { translateY: ty + centerOffsetY },
                { scale: s },
            ],
        };
    });

    return (
        <View style={styles.container}>
            <GestureDetector gesture={Gesture.Race(Gesture.Tap().numberOfTaps(2).onStart(() => fitToScreen()), Gesture.Simultaneous(pinch, pan))}>
                <View style={styles.gestureArea}>
                    <Animated.View
                        style={[{ width: contentWidth, height: contentHeight }, animatedStyle]}
                        // Hardware textures can crash on Android if scale is too high
                        renderToHardwareTextureAndroid={Platform.OS === 'android' && scale.value < 3}
                    >
                        {children}
                    </Animated.View>
                </View>
            </GestureDetector>
        </View>
    );
});

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC', overflow: 'hidden' },
    gestureArea: { flex: 1, backgroundColor: 'transparent' },
});