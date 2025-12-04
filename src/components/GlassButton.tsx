import React from 'react';
import {
    StyleSheet,
    Text,
    Pressable,
    ViewStyle,
    StyleProp,
    TextStyle,
} from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors, timing } from '../theme/colors';

interface GlassButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'small' | 'medium' | 'large';
    icon?: React.ReactNode;
    disabled?: boolean;
    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const GlassButton: React.FC<GlassButtonProps> = ({
    title,
    onPress,
    variant = 'primary',
    size = 'medium',
    icon,
    disabled = false,
    style,
    textStyle,
}) => {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const handlePressIn = () => {
        scale.value = withSpring(0.95, timing.spring);
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, timing.spring);
    };

    const handlePress = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
    };

    const getVariantStyles = () => {
        switch (variant) {
            case 'primary':
                return {
                    container: {
                        backgroundColor: colors.accent.primary,
                        borderColor: 'transparent',
                    },
                    text: { color: colors.text.primary },
                };
            case 'secondary':
                return {
                    container: {
                        backgroundColor: colors.glass.background,
                        borderColor: colors.glass.border,
                    },
                    text: { color: colors.text.primary },
                };
            case 'ghost':
                return {
                    container: {
                        backgroundColor: 'transparent',
                        borderColor: 'transparent',
                    },
                    text: { color: colors.text.secondary },
                };
            default:
                return {
                    container: {},
                    text: {},
                };
        }
    };

    const getSizeStyles = () => {
        switch (size) {
            case 'small':
                return {
                    container: { paddingVertical: 8, paddingHorizontal: 16 },
                    text: { fontSize: 14 },
                };
            case 'large':
                return {
                    container: { paddingVertical: 18, paddingHorizontal: 32 },
                    text: { fontSize: 18 },
                };
            default:
                return {
                    container: { paddingVertical: 14, paddingHorizontal: 24 },
                    text: { fontSize: 16 },
                };
        }
    };

    const variantStyles = getVariantStyles();
    const sizeStyles = getSizeStyles();

    return (
        <AnimatedPressable
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled}
            style={[
                animatedStyle,
                styles.button,
                variantStyles.container,
                sizeStyles.container,
                disabled && styles.disabled,
                style,
            ]}
        >
            {icon}
            <Text
                style={[
                    styles.text,
                    variantStyles.text,
                    sizeStyles.text,
                    icon && styles.textWithIcon,
                    disabled && styles.disabledText,
                    textStyle,
                ]}
            >
                {title}
            </Text>
        </AnimatedPressable>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 16,
        borderWidth: 1,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 5,
    },
    text: {
        fontWeight: '600',
    },
    textWithIcon: {
        marginLeft: 8,
    },
    disabled: {
        opacity: 0.5,
    },
    disabledText: {
        color: colors.text.muted,
    },
});
