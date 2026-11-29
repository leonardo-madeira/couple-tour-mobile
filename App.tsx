import { Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Brand, Loading } from './src/components/ui';
import { styles } from './src/theme';
export default function App() {
  const [loaded, error] = useFonts({ DMRegular: require('./src/assets/DMSans_400Regular.ttf'), DMSemibold: require('./src/assets/DMSans_600SemiBold.ttf'), DMBold: require('./src/assets/DMSans_700Bold.ttf'), Bricolage: require('./src/assets/BricolageGrotesque_700Bold.ttf') });
  return <SafeAreaProvider><StatusBar style="dark" /><SafeAreaView style={styles.screen}>{!loaded && !error ? <Loading /> : <View style={styles.content}><Brand /><Text style={styles.title}>Dois olhares, uma memória.</Text><Text style={styles.subtitle}>Uma nova forma de guardar os rolês de vocês.</Text></View>}</SafeAreaView></SafeAreaProvider>;
}
