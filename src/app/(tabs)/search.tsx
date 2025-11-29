import { useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RecipeCard from "../../components/RecipeCard";
import { useMealsByCategory, useSearchMeals } from "../../hooks/useRecipes";

const Search = () => {
  const params = useLocalSearchParams<{ category?: string }>();
  const [q, setQ] = useState("");
  const search = useSearchMeals(q.trim());
  const byCategory = useMealsByCategory(params.category || "");
  const results = q.trim()
    ? useSearchMeals(q.trim())
    : useMealsByCategory(params.category || "");
  const [imagesReady, setImagesReady] = useState<Record<string, boolean>>({});
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView className="flex-1 p-4">
        <Text className="text-2xl font-bold dark:text-white">Search</Text>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search recipes..."
          className="mt-3 border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
        />
        <View className="mt-4">
          {results.isLoading ? (
            <View className="mt-6 items-center justify-center h-20">
              <ActivityIndicator size="large" color="#f97316" />
            </View>
          ) : results.data?.meals ? (
            <View className="mt-3">
              {/* Preload all images and only render when all loaded */}
              {results.data.meals.map((m: any) => (
                <Image
                  key={`preload-${m.idMeal}`}
                  source={{ uri: m.strMealThumb }}
                  className="w-0 h-0"
                  onLoad={() =>
                    setImagesReady((s) => ({ ...s, [m.idMeal]: true }))
                  }
                />
              ))}
              {results.data.meals.every((m: any) => imagesReady[m.idMeal]) ? (
                results.data.meals.map((m: any) => (
                  <RecipeCard
                    key={m.idMeal}
                    id={m.idMeal}
                    title={m.strMeal}
                    thumbnail={m.strMealThumb}
                  />
                ))
              ) : (
                <View className="items-center justify-center h-20">
                  <ActivityIndicator size="small" color="#f97316" />
                </View>
              )}
            </View>
          ) : (
            <View className="mt-4">
              <Text className="dark:text-white">No results yet.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Search;
