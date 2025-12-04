import React, { useEffect } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    Easing,
    interpolate,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OrbProps {
    size: number;
    color: string;
    initialX: number;
    initialY: number;
    duration: number;
    delay?: number;
}

const FloatingOrb: React.FC<OrbProps> = ({
    size,
    color,
    initialX,
    initialY,
    duration,
    delay = 0
}) => {
    const progress = useSharedValue(0);
    const scale = useSharedValue(1);

    useEffect(() => {
        // Start floating animation after delay
        const timeout = setTimeout(() => {
            progress.value = withRepeat(
                withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }),
                -1,
                true
            );

            scale.value = withRepeat(
                withSequence(
                    withTiming(1.2, { duration: duration * 0.5, easing: Easing.inOut(Easing.ease) }),
                    withTiming(0.9, { duration: duration * 0.5, easing: Easing.inOut(Easing.ease) })
                ),
                -1,
                true
            );
        }, delay);

        return () => clearTimeout(timeout);
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        const translateX = interpolate(
            progress.value,
            [0, 0.25, 0.5, 0.75, 1],
            [0, 30, 0, -30, 0]
        );
        const translateY = interpolate(
            progress.value,
            [0, 0.33, 0.66, 1],
            [0, -40, 20, 0]
        );

        return {
            transform: [
                { translateX },
                { translateY },
                { scale: scale.value },
            ],
        };
    });

    return (
        <Animated.View
            style={[
                styles.orb,
                animatedStyle,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: color,
                    left: initialX,
                    top: initialY,
                },
            ]}
        />
    );
};

interface AnimatedBackgroundProps {
    children: React.ReactNode;
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({ children }) => {
    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[
                    colors.backgroundGradient.start,
                    colors.backgroundGradient.middle,
                    colors.backgroundGradient.end,
                ]}
                locations={[0, 0.5, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />

            {/* Floating liquid glass orbs */}
            <FloatingOrb
                size={250}
                color={colors.orbs.purple}
                initialX={-50}
                initialY={SCREEN_HEIGHT * 0.1}
                duration={8000}
                delay={0}
            />
            <FloatingOrb
                size={200}
                color={colors.orbs.blue}
                initialX={SCREEN_WIDTH * 0.6}
                initialY={SCREEN_HEIGHT * 0.25}
                duration={10000}
                delay={500}
            />
            <FloatingOrb
                size={180}
                color={colors.orbs.pink}
                initialX={SCREEN_WIDTH * 0.3}
                initialY={SCREEN_HEIGHT * 0.55}
                duration={7000}
                delay={1000}
            />
            <FloatingOrb
                size={220}
                color={colors.orbs.cyan}
                initialX={SCREEN_WIDTH * 0.1}
                initialY={SCREEN_HEIGHT * 0.75}
                duration={9000}
                delay={1500}
            />
            <FloatingOrb
                size={150}
                color={colors.orbs.purple}
                initialX={SCREEN_WIDTH * 0.7}
                initialY={SCREEN_HEIGHT * 0.65}
                duration={11000}
                delay={2000}
            />

            {/* Content overlay */}
            <View style={styles.content}>
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
    },
    orb: {
        position: 'absolute',
        // Blur effect will be applied via shadows for performance
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 50,
    },
    content: {
        flex: 1,
        zIndex: 1,
    },
});
