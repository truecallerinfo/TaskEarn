// Powered by OnSpace.AI
import { AlertProvider } from '@/template';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../contexts/AuthContext';
import { TaskProvider } from '../contexts/TaskContext';
import { WalletProvider } from '../contexts/WalletContext';
import { NotificationProvider } from '../contexts/NotificationContext';

export default function RootLayout() {
  return (
    <AlertProvider>
      <SafeAreaProvider>
        <AuthProvider>
          <TaskProvider>
            <WalletProvider>
              <NotificationProvider>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="index" />
                  <Stack.Screen name="login" />
                  <Stack.Screen name="register" />
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="task/[id]" options={{ headerShown: true, title: 'Task Details', headerBackTitle: 'Back' }} />
                  <Stack.Screen name="admin" options={{ headerShown: false }} />
                  <Stack.Screen name="notifications" options={{ headerShown: true, title: 'Notifications', headerBackTitle: 'Back' }} />
                  <Stack.Screen name="withdraw" options={{ headerShown: true, title: 'Withdraw Funds', headerBackTitle: 'Back' }} />
                  <Stack.Screen name="referral" options={{ headerShown: true, title: 'Referral Program', headerBackTitle: 'Back' }} />
                </Stack>
              </NotificationProvider>
            </WalletProvider>
          </TaskProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </AlertProvider>
  );
}
