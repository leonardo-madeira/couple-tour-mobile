import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Loading } from "./src/components/ui";
import { styles } from "./src/theme";
import { SessionProvider } from "./src/context/SessionContext";
import { AppNavigator } from "./src/navigation/AppNavigator";
export default function App() {
  const [loaded, error] = useFonts({
    DMRegular: require("./src/assets/DMSans_400Regular.ttf"),
    DMSemibold: require("./src/assets/DMSans_600SemiBold.ttf"),
    DMBold: require("./src/assets/DMSans_700Bold.ttf"),
    Bricolage: require("./src/assets/BricolageGrotesque_700Bold.ttf"),
  });
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
        {!loaded && !error ? (
          <Loading />
        ) : (
          <SessionProvider>
            <AppNavigator />
          </SessionProvider>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
