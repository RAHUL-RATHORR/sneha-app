import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { AppProvider } from './src/context/AppContext';
import { AuthProvider } from './src/context/AuthContext';
import { LanguageProvider } from './src/context/LanguageContext';
import ForceUpdate from './src/components/ForceUpdate';
import { StatusBar } from 'expo-status-bar';
import { usePreventScreenCapture } from 'expo-screen-capture';

export default function App() {
  usePreventScreenCapture();
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppProvider>
          <SafeAreaProvider>
            <StatusBar style="light" backgroundColor="#111827" />
            <ForceUpdate>
              <AppNavigator />
            </ForceUpdate>
          </SafeAreaProvider>
        </AppProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
