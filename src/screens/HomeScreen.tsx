import React, { useState, useMemo } from 'react';
import {
    StyleSheet,
    Text,
    View,
    FlatList,
    TextInput,
    Pressable,
    RefreshControl,
} from 'react-native';
import Animated, {
    FadeInDown,
    FadeIn,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { GlassCard } from '../components/GlassCard';
import { TodoItem } from '../components/TodoItem';
import { AddTodoModal } from '../components/AddTodoModal';
import { useTodo, Todo, Category } from '../context/TodoContext';
import { colors, timing } from '../theme/colors';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const categories: { value: Category | 'all'; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { value: 'all', label: 'All', icon: 'apps' },
    { value: 'work', label: 'Work', icon: 'briefcase' },
    { value: 'personal', label: 'Personal', icon: 'person' },
    { value: 'shopping', label: 'Shopping', icon: 'cart' },
    { value: 'health', label: 'Health', icon: 'heart' },
    { value: 'study', label: 'Study', icon: 'book' },
    { value: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];

export const HomeScreen: React.FC = () => {
    const { state, getFilteredTodos, setFilter } = useTodo();
    const [modalVisible, setModalVisible] = useState(false);
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const fabScale = useSharedValue(1);
    const filteredTodos = getFilteredTodos();

    // Stats
    const stats = useMemo(() => {
        const total = state.todos.length;
        const completed = state.todos.filter((t) => t.completed).length;
        const active = total - completed;
        return { total, completed, active };
    }, [state.todos]);

    const fabAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: fabScale.value }],
    }));

    const handleFabPressIn = () => {
        fabScale.value = withSpring(0.9, timing.spring);
    };

    const handleFabPressOut = () => {
        fabScale.value = withSpring(1, timing.spring);
    };

    const handleAddTodo = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setEditingTodo(null);
        setModalVisible(true);
    };

    const handleEditTodo = (todo: Todo) => {
        setEditingTodo(todo);
        setModalVisible(true);
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        // Simulated refresh - data is already persisted
        setTimeout(() => setRefreshing(false), 800);
    };

    const handleCategoryFilter = async (category: Category | 'all') => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setFilter({ category });
    };

    const renderEmptyState = () => (
        <Animated.View
            entering={FadeIn.delay(300).duration(400)}
            style={styles.emptyContainer}
        >
            <View style={styles.emptyIconContainer}>
                <Ionicons name="checkmark-done-circle" size={80} color={colors.accent.primary} />
            </View>
            <Text style={styles.emptyTitle}>
                {state.filter.category !== 'all' || state.filter.searchQuery
                    ? 'No matching tasks'
                    : 'All clear!'}
            </Text>
            <Text style={styles.emptySubtitle}>
                {state.filter.category !== 'all' || state.filter.searchQuery
                    ? 'Try adjusting your filters'
                    : 'Tap + to add your first task'}
            </Text>
        </Animated.View>
    );

    return (
        <AnimatedBackground>
            <View style={styles.container}>
                {/* Header */}
                <Animated.View
                    entering={FadeInDown.delay(100).springify()}
                    style={styles.header}
                >
                    <View>
                        <Text style={styles.greeting}>Your Tasks</Text>
                        <Text style={styles.date}>
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </Text>
                    </View>

                    {/* Stats */}
                    <View style={styles.statsContainer}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{stats.active}</Text>
                            <Text style={styles.statLabel}>Active</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: colors.accent.success }]}>
                                {stats.completed}
                            </Text>
                            <Text style={styles.statLabel}>Done</Text>
                        </View>
                    </View>
                </Animated.View>

                {/* Search Bar */}
                <Animated.View
                    entering={FadeInDown.delay(200).springify()}
                    style={styles.searchContainer}
                >
                    <GlassCard style={styles.searchCard} animated={false}>
                        <Ionicons name="search" size={20} color={colors.text.tertiary} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search tasks..."
                            placeholderTextColor={colors.text.muted}
                            value={state.filter.searchQuery}
                            onChangeText={(text) => setFilter({ searchQuery: text })}
                        />
                        {state.filter.searchQuery ? (
                            <Pressable onPress={() => setFilter({ searchQuery: '' })}>
                                <Ionicons name="close-circle" size={20} color={colors.text.tertiary} />
                            </Pressable>
                        ) : null}
                    </GlassCard>
                </Animated.View>

                {/* Category Filter */}
                <Animated.View entering={FadeInDown.delay(300).springify()}>
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoriesContainer}
                        data={categories}
                        keyExtractor={(item) => item.value}
                        renderItem={({ item }) => {
                            const isSelected = state.filter.category === item.value;
                            const categoryColor = item.value === 'all'
                                ? colors.accent.primary
                                : colors.categories[item.value];

                            return (
                                <Pressable
                                    onPress={() => handleCategoryFilter(item.value)}
                                    style={[
                                        styles.categoryChip,
                                        isSelected && {
                                            backgroundColor: `${categoryColor}30`,
                                            borderColor: categoryColor,
                                        },
                                    ]}
                                >
                                    <Ionicons
                                        name={item.icon}
                                        size={16}
                                        color={isSelected ? categoryColor : colors.text.tertiary}
                                    />
                                    <Text
                                        style={[
                                            styles.categoryChipText,
                                            isSelected && { color: categoryColor },
                                        ]}
                                    >
                                        {item.label}
                                    </Text>
                                </Pressable>
                            );
                        }}
                    />
                </Animated.View>

                {/* Status Filter Tabs */}
                <Animated.View
                    entering={FadeInDown.delay(350).springify()}
                    style={styles.statusFilterContainer}
                >
                    {(['all', 'active', 'completed'] as const).map((status) => {
                        const isSelected = state.filter.status === status;
                        const getLabel = () => {
                            switch (status) {
                                case 'all': return `All (${stats.total})`;
                                case 'active': return `Active (${stats.active})`;
                                case 'completed': return `Done (${stats.completed})`;
                            }
                        };
                        return (
                            <Pressable
                                key={status}
                                onPress={async () => {
                                    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    setFilter({ status });
                                }}
                                style={[
                                    styles.statusTab,
                                    isSelected && styles.statusTabActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.statusTabText,
                                        isSelected && styles.statusTabTextActive,
                                    ]}
                                >
                                    {getLabel()}
                                </Text>
                            </Pressable>
                        );
                    })}
                </Animated.View>

                {/* Todo List */}
                <FlatList
                    data={filteredTodos}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item, index }) => (
                        <Animated.View entering={FadeInDown.delay(100 + index * 50).springify()}>
                            <TodoItem todo={item} onPress={handleEditTodo} />
                        </Animated.View>
                    )}
                    ListEmptyComponent={renderEmptyState}
                    contentContainerStyle={[
                        styles.listContent,
                        filteredTodos.length === 0 && styles.emptyListContent,
                    ]}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            tintColor={colors.accent.primary}
                            colors={[colors.accent.primary]}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />

                {/* FAB */}
                <AnimatedPressable
                    style={[styles.fab, fabAnimatedStyle]}
                    onPress={handleAddTodo}
                    onPressIn={handleFabPressIn}
                    onPressOut={handleFabPressOut}
                >
                    <Ionicons name="add" size={32} color="#FFF" />
                </AnimatedPressable>

                {/* Add/Edit Modal */}
                <AddTodoModal
                    visible={modalVisible}
                    onClose={() => {
                        setModalVisible(false);
                        setEditingTodo(null);
                    }}
                    editTodo={editingTodo}
                />
            </View>
        </AnimatedBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    greeting: {
        fontSize: 32,
        fontWeight: '700',
        color: colors.text.primary,
        marginBottom: 4,
    },
    date: {
        fontSize: 15,
        color: colors.text.secondary,
    },
    statsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.glass.background,
        borderRadius: 16,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.glass.border,
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text.primary,
    },
    statLabel: {
        fontSize: 12,
        color: colors.text.tertiary,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: colors.glass.border,
        marginHorizontal: 16,
    },
    searchContainer: {
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    searchCard: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        gap: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: colors.text.primary,
    },
    categoriesContainer: {
        paddingHorizontal: 16,
        gap: 10,
        marginBottom: 16,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: colors.glass.background,
        borderWidth: 1,
        borderColor: colors.glass.border,
        gap: 6,
    },
    categoryChipText: {
        fontSize: 13,
        fontWeight: '500',
        color: colors.text.tertiary,
    },
    listContent: {
        paddingBottom: 100,
    },
    emptyListContent: {
        flex: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: `${colors.accent.primary}20`,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: '600',
        color: colors.text.primary,
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 15,
        color: colors.text.secondary,
        textAlign: 'center',
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.accent.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: colors.accent.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 8,
    },
    statusFilterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 12,
        gap: 8,
    },
    statusTab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: colors.glass.background,
        borderWidth: 1,
        borderColor: colors.glass.border,
    },
    statusTabActive: {
        backgroundColor: `${colors.accent.primary}25`,
        borderColor: colors.accent.primary,
    },
    statusTabText: {
        fontSize: 13,
        fontWeight: '500',
        color: colors.text.tertiary,
    },
    statusTabTextActive: {
        color: colors.accent.primary,
        fontWeight: '600',
    },
});
