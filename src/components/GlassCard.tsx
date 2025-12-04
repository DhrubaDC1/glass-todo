import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
    FadeIn,
    FadeOut,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { colors, blurIntensity } from '../theme/colors';

interface GlassCardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    intensity?: 'light' | 'medium' | 'heavy';
    variant?: 'default' | 'completed' | 'active';
    animated?: boolean;
}

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

export const GlassCard: React.FC<GlassCardProps> = ({
    children,
    style,
    intensity = 'medium',
    variant = 'default',
    animated = true,
}) => {
    const getVariantStyles = () => {
        switch (variant) {
            case 'completed':
                return {
                    backgroundColor: colors.completed.background,
                    borderColor: colors.completed.border,
                };
            case 'active':
                return {
                    backgroundColor: 'rgba(139, 92, 246, 0.15)',
                    borderColor: colors.accent.primary,
                };
            default:
                return {
                    backgroundColor: colors.glass.background,
                    borderColor: colors.glass.border,
                };
        }
    };

    const variantStyles = getVariantStyles();

    const content = (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: variantStyles.backgroundColor,
                    borderColor: variantStyles.borderColor,
                },
                style,
            ]}
        >
            {children}
        </View>
    );

    if (animated) {
        return (
            <Animated.View
                entering={FadeIn.duration(300)}
                exiting={FadeOut.duration(200)}
            >
                {content}
            </Animated.View>
        );
    }

    return content;
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 20,
        borderWidth: 1,
        padding: 16,
        overflow: 'hidden',
        // Glass shadow effect
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 5,
    },
});
