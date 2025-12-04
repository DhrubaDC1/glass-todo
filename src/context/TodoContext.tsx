import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
export type Priority = 'high' | 'medium' | 'low';
export type Category = 'work' | 'personal' | 'shopping' | 'health' | 'study' | 'other';

export interface Todo {
    id: string;
    title: string;
    description?: string;
    completed: boolean;
    priority: Priority;
    category: Category;
    dueDate?: string;
    createdAt: string;
    completedAt?: string;
}

interface TodoState {
    todos: Todo[];
    filter: {
        category: Category | 'all';
        priority: Priority | 'all';
        status: 'all' | 'active' | 'completed';
        searchQuery: string;
    };
    isLoading: boolean;
}

type TodoAction =
    | { type: 'SET_TODOS'; payload: Todo[] }
    | { type: 'ADD_TODO'; payload: Todo }
    | { type: 'UPDATE_TODO'; payload: Todo }
    | { type: 'DELETE_TODO'; payload: string }
    | { type: 'TOGGLE_TODO'; payload: string }
    | { type: 'SET_FILTER'; payload: Partial<TodoState['filter']> }
    | { type: 'SET_LOADING'; payload: boolean };

const initialState: TodoState = {
    todos: [],
    filter: {
        category: 'all',
        priority: 'all',
        status: 'all',
        searchQuery: '',
    },
    isLoading: true,
};

const STORAGE_KEY = '@glasstodo:todos';

function todoReducer(state: TodoState, action: TodoAction): TodoState {
    switch (action.type) {
        case 'SET_TODOS':
            return { ...state, todos: action.payload, isLoading: false };
        case 'ADD_TODO':
            return { ...state, todos: [action.payload, ...state.todos] };
        case 'UPDATE_TODO':
            return {
                ...state,
                todos: state.todos.map((todo) =>
                    todo.id === action.payload.id ? action.payload : todo
                ),
            };
        case 'DELETE_TODO':
            return {
                ...state,
                todos: state.todos.filter((todo) => todo.id !== action.payload),
            };
        case 'TOGGLE_TODO':
            return {
                ...state,
                todos: state.todos.map((todo) =>
                    todo.id === action.payload
                        ? {
                            ...todo,
                            completed: !todo.completed,
                            completedAt: !todo.completed ? new Date().toISOString() : undefined,
                        }
                        : todo
                ),
            };
        case 'SET_FILTER':
            return { ...state, filter: { ...state.filter, ...action.payload } };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        default:
            return state;
    }
}

interface TodoContextType {
    state: TodoState;
    addTodo: (todo: Omit<Todo, 'id' | 'createdAt' | 'completed'>) => void;
    updateTodo: (todo: Todo) => void;
    deleteTodo: (id: string) => void;
    toggleTodo: (id: string) => void;
    setFilter: (filter: Partial<TodoState['filter']>) => void;
    getFilteredTodos: () => Todo[];
}

const TodoContext = createContext<TodoContextType | undefined>(undefined);

export const TodoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(todoReducer, initialState);

    // Load todos from storage on mount
    useEffect(() => {
        loadTodos();
    }, []);

    // Save todos to storage whenever they change
    useEffect(() => {
        if (!state.isLoading) {
            saveTodos();
        }
    }, [state.todos]);

    const loadTodos = async () => {
        try {
            const stored = await AsyncStorage.getItem(STORAGE_KEY);
            if (stored) {
                dispatch({ type: 'SET_TODOS', payload: JSON.parse(stored) });
            } else {
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        } catch (error) {
            console.error('Failed to load todos:', error);
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const saveTodos = async () => {
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
        } catch (error) {
            console.error('Failed to save todos:', error);
        }
    };

    const generateId = () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };

    const addTodo = (todoData: Omit<Todo, 'id' | 'createdAt' | 'completed'>) => {
        const newTodo: Todo = {
            ...todoData,
            id: generateId(),
            completed: false,
            createdAt: new Date().toISOString(),
        };
        dispatch({ type: 'ADD_TODO', payload: newTodo });
    };

    const updateTodo = (todo: Todo) => {
        dispatch({ type: 'UPDATE_TODO', payload: todo });
    };

    const deleteTodo = (id: string) => {
        dispatch({ type: 'DELETE_TODO', payload: id });
    };

    const toggleTodo = (id: string) => {
        dispatch({ type: 'TOGGLE_TODO', payload: id });
    };

    const setFilter = (filter: Partial<TodoState['filter']>) => {
        dispatch({ type: 'SET_FILTER', payload: filter });
    };

    const getFilteredTodos = (): Todo[] => {
        let filtered = [...state.todos];
        const { category, priority, status, searchQuery } = state.filter;

        if (category !== 'all') {
            filtered = filtered.filter((todo) => todo.category === category);
        }

        if (priority !== 'all') {
            filtered = filtered.filter((todo) => todo.priority === priority);
        }

        if (status !== 'all') {
            filtered = filtered.filter((todo) =>
                status === 'completed' ? todo.completed : !todo.completed
            );
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (todo) =>
                    todo.title.toLowerCase().includes(query) ||
                    todo.description?.toLowerCase().includes(query)
            );
        }

        // Sort: incomplete first, then by priority, then by creation date
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return filtered.sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            if (a.priority !== b.priority) {
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
    };

    return (
        <TodoContext.Provider
            value={{
                state,
                addTodo,
                updateTodo,
                deleteTodo,
                toggleTodo,
                setFilter,
                getFilteredTodos,
            }}
        >
            {children}
        </TodoContext.Provider>
    );
};

export const useTodo = (): TodoContextType => {
    const context = useContext(TodoContext);
    if (!context) {
        throw new Error('useTodo must be used within a TodoProvider');
    }
    return context;
};
