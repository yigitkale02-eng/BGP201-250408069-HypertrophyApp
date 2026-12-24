import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { C, U } from '../constants/theme';
export default function AppNavigator() {
  const { busy, user } = useAuth();
  if (busy)
    return (
      <View style={[U.page, U.center]}>
        <ActivityIndicator color={C.red} />
      </View>
    );
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="browse" />
        <Stack.Screen name="editor" />
        <Stack.Screen name="session" />
        <Stack.Screen name="measurements" />
        <Stack.Screen name="coach" />
        <Stack.Screen name="history" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>
    </Stack>
  );
}
