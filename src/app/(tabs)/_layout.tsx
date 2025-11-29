import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { useTheme } from "../../context/ThemeContext";

const MainLayout = () => {
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? "#0f172a" : "#fff",
          borderTopWidth: 0,
          elevation: 5,
        },
        tabBarActiveTintColor: "#f97316",
        tabBarInactiveTintColor: isDark ? "#94a3b8" : "#6b7280",
        tabBarIcon: ({ color, size , }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home";
          if (route.name === "search") iconName = "search";
          else if (route.name === "categories") iconName = "list";
          else if (route.name === "my-recipes") iconName = "book";
          else if (route.name === "favorites") iconName = "heart";
          else if (route.name === "profile") iconName = "person";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="search" options={{ title: "Search" }} />
      <Tabs.Screen name="categories" options={{ title: "Categories" }} />
      <Tabs.Screen name="my-recipes" options={{ title: "My Recipes" }} />
      <Tabs.Screen name="favorites" options={{ title: "Favorites" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
};

export default MainLayout;
