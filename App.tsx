import { useFonts } from 'expo-font';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed/800ExtraBold_Italic';
import { StatusBar } from 'expo-status-bar';
import { View, Text } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { WorkoutProvider } from './src/context/WorkoutContext';
import AppNavigator from './src/navigation/AppNavigator';
import { U, C } from './src/constants/theme';
function Session() {
  const { user, error } = useAuth();
  return (
    <WorkoutProvider key={user?.uid ?? 'none'}>
      <AppNavigator />
      {user && !!error && <Text style={[U.danger, { backgroundColor: C.panel, padding: 8 }]}>{error}</Text>}
    </WorkoutProvider>
  );
}
export default function App() {
  const [loaded, error] = useFonts({
    Montserrat_500Medium,
    Montserrat_700Bold,
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold_Italic,
  });
  if (!loaded && !error) return <View style={U.page} />;
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Session />
    </AuthProvider>
  );
}
