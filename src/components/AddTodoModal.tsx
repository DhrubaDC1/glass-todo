import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    ScrollView,
    TouchableOpacity,
    Modal,
    KeyboardAvoidingView,
    Platform,
    Pressable,
} from 'react-native';
import Animated, {
    FadeIn,
    FadeOut,
    SlideInDown,
    SlideOutDown,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';
import { Todo, Priority, Category, useTodo } from '../context/TodoContext';
import { colors } from '../theme/colors';

interface AddTodoModalProps {
    visible: boolean;
    onClose: () => void;
    editTodo?: Todo | null;
}

const priorities: { value: Priority; label: string; color: string }[] = [
    { value: 'high', label: 'High', color: colors.priority.high.main },
    { value: 'medium', label: 'Medium', color: colors.priority.medium.main },
    { value: 'low', label: 'Low', color: colors.priority.low.main },
];

const categories: { value: Category; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { value: 'work', label: 'Work', icon: 'briefcase' },
    { value: 'personal', label: 'Personal', icon: 'person' },
    { value: 'shopping', label: 'Shopping', icon: 'cart' },
    { value: 'health', label: 'Health', icon: 'heart' },
    { value: 'study', label: 'Study', icon: 'book' },
    { value: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];

export const AddTodoModal: React.FC<AddTodoModalProps> = ({
    visible,
    onClose,
    editTodo,
}) => {
    const { addTodo, updateTodo } = useTodo();
    const [title, setTitle] = useState(editTodo?.title || '');
    const [description, setDescription] = useState(editTodo?.description || '');
    const [priority, setPriority] = useState<Priority>(editTodo?.priority || 'medium');
    const [category, setCategory] = useState<Category>(editTodo?.category || 'personal');
    const [dueDate, setDueDate] = useState<Date | null>(
        editTodo?.dueDate ? new Date(editTodo.dueDate) : null
    );
    const [showDatePicker, setShowDatePicker] = useState(false);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setPriority('medium');
        setCategory('personal');
        setDueDate(null);
    };

    const handleSubmit = async () => {
        if (!title.trim()) return;

        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const todoData = {
            title: title.trim(),
            description: description.trim() || undefined,
            priority,
            category,
            dueDate: dueDate?.toISOString(),
        };

        if (editTodo) {
            updateTodo({
                ...editTodo,
                ...todoData,
            });
        } else {
            addTodo(todoData);
        }

        resetForm();
        onClose();
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setDueDate(selectedDate);
        }
    };

    // Reset form when editTodo changes
    React.useEffect(() => {
        if (editTodo) {
            setTitle(editTodo.title);
            setDescription(editTodo.description || '');
            setPriority(editTodo.priority);
            setCategory(editTodo.category);
            setDueDate(editTodo.dueDate ? new Date(editTodo.dueDate) : null);
        } else {
            resetForm();
        }
    }, [editTodo]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
        >
            <Animated.View
                entering={FadeIn.duration(200)}
                exiting={FadeOut.duration(150)}
                style={styles.overlay}
            >
                <BlurView intensity={30} style={StyleSheet.absoluteFill} tint="dark" />
                <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    <Animated.View
                        entering={SlideInDown.springify().damping(15)}
                        exiting={SlideOutDown.duration(200)}
                        style={styles.modalContent}
                    >
                        <GlassCard style={styles.card} animated={false}>
                            {/* Header */}
                            <View style={styles.header}>
                                <Text style={styles.headerTitle}>
                                    {editTodo ? 'Edit Task' : 'New Task'}
                                </Text>
                                <Pressable onPress={handleClose} style={styles.closeButton}>
                                    <Ionicons name="close" size={24} color={colors.text.secondary} />
                                </Pressable>
                            </View>

                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                style={styles.scrollContent}
                            >
                                {/* Title Input */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Title</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={title}
                                        onChangeText={setTitle}
                                        placeholder="What needs to be done?"
                                        placeholderTextColor={colors.text.muted}
                                        autoFocus
                                    />
                                </View>

                                {/* Description Input */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Description (optional)</Text>
                                    <TextInput
                                        style={[styles.input, styles.textArea]}
                                        value={description}
                                        onChangeText={setDescription}
                                        placeholder="Add more details..."
                                        placeholderTextColor={colors.text.muted}
                                        multiline
                                        numberOfLines={3}
                                        textAlignVertical="top"
                                    />
                                </View>

                                {/* Priority Selection */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Priority</Text>
                                    <View style={styles.optionRow}>
                                        {priorities.map((p) => (
                                            <TouchableOpacity
                                                key={p.value}
                                                style={[
                                                    styles.priorityOption,
                                                    priority === p.value && {
                                                        backgroundColor: `${p.color}25`,
                                                        borderColor: p.color,
                                                    },
                                                ]}
                                                onPress={() => {
                                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                                    setPriority(p.value);
                                                }}
                                            >
                                                <View style={[styles.priorityDot, { backgroundColor: p.color }]} />
                                                <Text
                                                    style={[
                                                        styles.optionText,
                                                        priority === p.value && { color: p.color },
                                                    ]}
                                                >
                                                    {p.label}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>

                                {/* Category Selection */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Category</Text>
                                    <View style={styles.categoryGrid}>
                                        {categories.map((c) => {
                                            const isSelected = category === c.value;
                                            const categoryColor = colors.categories[c.value];
                                            return (
                                                <TouchableOpacity
                                                    key={c.value}
                                                    style={[
                                                        styles.categoryOption,
                                                        isSelected && {
                                                            backgroundColor: `${categoryColor}25`,
                                                            borderColor: categoryColor,
                                                        },
                                                    ]}
                                                    onPress={() => {
                                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                                        setCategory(c.value);
                                                    }}
                                                >
                                                    <Ionicons
                                                        name={c.icon}
                                                        size={18}
                                                        color={isSelected ? categoryColor : colors.text.tertiary}
                                                    />
                                                    <Text
                                                        style={[
                                                            styles.categoryText,
                                                            isSelected && { color: categoryColor },
                                                        ]}
                                                    >
                                                        {c.label}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                </View>

                                {/* Due Date */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Due Date (optional)</Text>
                                    <TouchableOpacity
                                        style={styles.dateButton}
                                        onPress={() => setShowDatePicker(true)}
                                    >
                                        <Ionicons
                                            name="calendar-outline"
                                            size={20}
                                            color={dueDate ? colors.accent.primary : colors.text.tertiary}
                                        />
                                        <Text
                                            style={[
                                                styles.dateText,
                                                dueDate && { color: colors.text.primary },
                                            ]}
                                        >
                                            {dueDate
                                                ? dueDate.toLocaleDateString('en-US', {
                                                    weekday: 'short',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })
                                                : 'Set due date'}
                                        </Text>
                                        {dueDate && (
                                            <Pressable
                                                onPress={() => setDueDate(null)}
                                                style={styles.clearDate}
                                            >
                                                <Ionicons name="close-circle" size={18} color={colors.text.muted} />
                                            </Pressable>
                                        )}
                                    </TouchableOpacity>
                                </View>

                                {showDatePicker && (
                                    <DateTimePicker
                                        value={dueDate || new Date()}
                                        mode="date"
                                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                        onChange={handleDateChange}
                                        minimumDate={new Date()}
                                        themeVariant="dark"
                                    />
                                )}
                            </ScrollView>

                            {/* Submit Button */}
                            <View style={styles.submitContainer}>
                                <GlassButton
                                    title={editTodo ? 'Save Changes' : 'Add Task'}
                                    onPress={handleSubmit}
                                    variant="primary"
                                    size="large"
                                    disabled={!title.trim()}
                                    icon={
                                        <Ionicons
                                            name={editTodo ? 'checkmark' : 'add'}
                                            size={20}
                                            color="#FFF"
                                        />
                                    }
                                    style={styles.submitButton}
                                />
                            </View>
                        </GlassCard>
                    </Animated.View>
                </KeyboardAvoidingView>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    keyboardView: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalContent: {
        maxHeight: '75%',
    },
    card: {
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        paddingBottom: 40,
        maxHeight: '100%',
    },
    scrollContent: {
        maxHeight: 400,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text.primary,
    },
    closeButton: {
        padding: 4,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text.secondary,
        marginBottom: 8,
    },
    input: {
        backgroundColor: colors.glass.background,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.glass.border,
        padding: 14,
        fontSize: 16,
        color: colors.text.primary,
    },
    textArea: {
        minHeight: 80,
        paddingTop: 14,
    },
    optionRow: {
        flexDirection: 'row',
        gap: 10,
    },
    priorityOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.glass.border,
        backgroundColor: colors.glass.background,
        gap: 6,
    },
    priorityDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    optionText: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.text.secondary,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    categoryOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.glass.border,
        backgroundColor: colors.glass.background,
        gap: 6,
    },
    categoryText: {
        fontSize: 13,
        fontWeight: '500',
        color: colors.text.tertiary,
    },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.glass.background,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.glass.border,
        padding: 14,
        gap: 10,
    },
    dateText: {
        flex: 1,
        fontSize: 16,
        color: colors.text.muted,
    },
    clearDate: {
        padding: 2,
    },
    submitContainer: {
        marginTop: 10,
    },
    submitButton: {
        width: '100%',
    },
});
