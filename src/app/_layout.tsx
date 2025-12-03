import * as NetInfo from "@react-native-community/netinfo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SqlProvider } from "../context/SqlProvider";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import "../styles/global.css";
const queryClient = new QueryClient();

export default function RootLayout() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  useEffect(() => {
    const netWorkListener = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });
  }, []);
  if (!isConnected) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>Check your internet connection..</Text>
      </View>
    );
  }
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemeClassWrapper>
          <SqlProvider>
            <QueryClientProvider client={queryClient}>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="recipe/[id]" />
                <Stack.Screen name="add-recipe" />
              </Stack>
            </QueryClientProvider>
          </SqlProvider>
        </ThemeClassWrapper>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function ThemeClassWrapper({ children }: { children: React.ReactNode }) {
  const { colorScheme } = useTheme();
  return (
    <View className={colorScheme === "dark" ? "dark flex-1" : "flex-1"}>
      {children}
    </View>
  );
}
