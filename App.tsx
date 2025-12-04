import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { TodoProvider } from './src/context/TodoContext';
import { HomeScreen } from './src/screens/HomeScreen';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TodoProvider>
        <StatusBar style="light" />
        <HomeScreen />
      </TodoProvider>
    </GestureHandlerRootView>
  );
}
