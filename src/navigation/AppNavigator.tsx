import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text, View } from "react-native";
import { useSession } from "../context/SessionContext";
import { LoginScreen, RegisterScreen } from "../features/auth/AuthScreens";
import {
  AccountScreen,
  AnswersScreen,
  CoupleProfileScreen,
  CoupleScreen,
  LinkScreen,
} from "../features/couple/CoupleScreens";
import { FeedScreen } from "../features/feed/FeedScreen";
import { SearchScreen } from "../features/feed/SearchScreen";
import { ComposeScreen } from "../features/post/ComposeScreen";
import { colors, fonts } from "../theme";
import type { RootStack, Tabs } from "./types";
const Stack = createNativeStackNavigator<RootStack>();
const Tab = createBottomTabNavigator<Tabs>();
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.coral,
    background: colors.paper,
    card: colors.surface,
    text: colors.ink,
    border: colors.line,
  },
};
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.coral,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        tabBarStyle: { paddingTop: 8 },
        sceneStyle: { backgroundColor: colors.paper },
      }}
    >
      <Tab.Screen
        name="Feed"
        component={FeedScreen}
        options={{
          title: "Rolês",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 23, color }}>⌂</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          title: "Busca",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 23, color }}>⌕</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Couple"
        component={CoupleScreen}
        options={{
          title: "Nosso casal",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 23, color }}>♡</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{
          title: "Meu perfil",
          tabBarIcon: ({ color, size }) => (
            <View
              accessible={false}
              style={{
                width: size,
                height: size,
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
              }}
            >
              <View
                style={{
                  width: size * 0.34,
                  height: size * 0.34,
                  borderRadius: size,
                  borderWidth: 2,
                  borderColor: color,
                }}
              />
              <View
                style={{
                  width: size * 0.72,
                  height: size * 0.38,
                  borderTopLeftRadius: size,
                  borderTopRightRadius: size,
                  borderWidth: 2,
                  borderColor: color,
                }}
              />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
export function AppNavigator() {
  const { session } = useSession();
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.paper },
          headerTintColor: colors.ink,
          headerTitleStyle: { fontFamily: fonts.heading },
          contentStyle: { backgroundColor: colors.paper },
        }}
      >
        {session ? (
          <Stack.Group navigationKey={session.token}>
            <Stack.Screen
              name="Main"
              component={MainTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Compose"
              component={ComposeScreen}
              options={{ title: "Seu rolê" }}
            />
            <Stack.Screen
              name="Link"
              component={LinkScreen}
              options={{ title: "Conexão do casal" }}
            />
            <Stack.Screen
              name="Answers"
              component={AnswersScreen}
              options={{ title: "Meu lado do perfil" }}
            />
            <Stack.Screen
              name="CoupleProfile"
              component={CoupleProfileScreen}
              options={{ title: "O casal" }}
            />
          </Stack.Group>
        ) : (
          <Stack.Group navigationKey="guest">
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: "Criar minha conta" }}
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
