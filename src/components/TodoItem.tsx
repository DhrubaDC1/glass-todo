import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
    runOnJS,
    FadeIn,
    SlideOutRight,
    Layout,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { Todo, useTodo, Priority, Category } from '../context/TodoContext';
import { colors, timing } from '../theme/colors';

interface TodoItemProps {
    todo: Todo;
    onPress?: (todo: Todo) => void;
}

const SWIPE_THRESHOLD = -80;

const categoryIcons: Record<Category, keyof typeof Ionicons.glyphMap> = {
    work: 'briefcase',
    personal: 'person',
    shopping: 'cart',
    health: 'heart',
    study: 'book',
    other: 'ellipsis-horizontal',
};

export const TodoItem: React.FC<TodoItemProps> = ({ todo, onPress }) => {
    const { toggleTodo, deleteTodo } = useTodo();
    const translateX = useSharedValue(0);
    const checkScale = useSharedValue(todo.completed ? 1 : 0);

    const handleToggle = async () => {
        await Haptics.impactAsync(
            todo.completed
                ? Haptics.ImpactFeedbackStyle.Light
                : Haptics.ImpactFeedbackStyle.Medium
        );
        checkScale.value = withSpring(todo.completed ? 0 : 1, timing.spring);
        toggleTodo(todo.id);
    };

    const handleDelete = async () => {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        deleteTodo(todo.id);
    };

    const panGesture = Gesture.Pan()
        .onUpdate((event) => {
            // Only allow swiping left
            if (event.translationX < 0) {
                translateX.value = Math.max(event.translationX, -120);
            }
        })
        .onEnd((event) => {
            if (translateX.value < SWIPE_THRESHOLD) {
                translateX.value = withTiming(-120, { duration: timing.fast });
                runOnJS(handleDelete)();
            } else {
                translateX.value = withSpring(0, timing.spring);
            }
        });

    const animatedCardStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    const animatedCheckStyle = useAnimatedStyle(() => ({
        transform: [{ scale: checkScale.value }],
        opacity: checkScale.value,
    }));

    const priorityColor = colors.priority[todo.priority].main;
    const categoryColor = colors.categories[todo.category];

    const formatDueDate = (dateString?: string) => {
        if (!dateString) return null;
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) return 'Today';
        if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <Animated.View
            entering={FadeIn.duration(300)}
            exiting={SlideOutRight.duration(200)}
            layout={Layout.springify()}
        >
            {/* Delete background */}
            <View style={styles.deleteBackground}>
                <Ionicons name="trash" size={24} color={colors.text.primary} />
            </View>

            <GestureDetector gesture={panGesture}>
                <Animated.View style={[styles.cardWrapper, animatedCardStyle]}>
                    <Pressable onPress={() => onPress?.(todo)}>
                        <GlassCard
                            variant={todo.completed ? 'completed' : 'default'}
                            animated={false}
                        >
                            <View style={styles.content}>
                                {/* Checkbox */}
                                <Pressable
                                    style={[styles.checkbox, { borderColor: priorityColor }]}
                                    onPress={handleToggle}
                                >
                                    <Animated.View
                                        style={[
                                            styles.checkFill,
                                            { backgroundColor: priorityColor },
                                            animatedCheckStyle
                                        ]}
                                    >
                                        <Ionicons name="checkmark" size={14} color="#FFF" />
                                    </Animated.View>
                                </Pressable>

                                {/* Content */}
                                <View style={styles.textContainer}>
                                    <Text
                                        style={[
                                            styles.title,
                                            todo.completed && styles.completedTitle
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {todo.title}
                                    </Text>

                                    {todo.description && (
                                        <Text
                                            style={[
                                                styles.description,
                                                todo.completed && styles.completedDescription
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {todo.description}
                                        </Text>
                                    )}

                                    {/* Tags row */}
                                    <View style={styles.tagsRow}>
                                        {/* Category badge */}
                                        <View style={[styles.badge, { backgroundColor: `${categoryColor}25` }]}>
                                            <Ionicons
                                                name={categoryIcons[todo.category]}
                                                size={12}
                                                color={categoryColor}
                                            />
                                            <Text style={[styles.badgeText, { color: categoryColor }]}>
                                                {todo.category}
                                            </Text>
                                        </View>

                                        {/* Priority indicator */}
                                        <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />

                                        {/* Due date */}
                                        {todo.dueDate && (
                                            <View style={styles.dueDateContainer}>
                                                <Ionicons
                                                    name="calendar-outline"
                                                    size={12}
                                                    color={colors.text.tertiary}
                                                />
                                                <Text style={styles.dueDate}>
                                                    {formatDueDate(todo.dueDate)}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </View>
                        </GlassCard>
                    </Pressable>
                </Animated.View>
            </GestureDetector>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    cardWrapper: {
        marginHorizontal: 16,
        marginVertical: 6,
    },
    deleteBackground: {
        position: 'absolute',
        right: 32,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        width: 60,
        backgroundColor: colors.accent.error,
        borderRadius: 20,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    checkFill: {
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
        marginLeft: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text.primary,
        marginBottom: 2,
    },
    completedTitle: {
        color: colors.completed.text,
        textDecorationLine: 'line-through',
    },
    description: {
        fontSize: 14,
        color: colors.text.secondary,
        marginBottom: 8,
    },
    completedDescription: {
        color: colors.text.muted,
    },
    tagsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '500',
        textTransform: 'capitalize',
    },
    priorityDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    dueDateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dueDate: {
        fontSize: 12,
        color: colors.text.tertiary,
    },
});
