import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RecipeCard from "../../components/RecipeCard";
import { useSql } from "../../context/SqlProvider";
import { mealdb } from "../../services/mealdb";

export default function FavoritesScreen() {
  const [items, setItems] = useState<
    { id: string; title: string; thumbnail: string }[]
  >([]);
  const { selectAll } = useSql();
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const rows = (await selectAll(
      "SELECT f.id as id, r.title as title, r.thumbnail as thumbnail FROM favorites f LEFT JOIN recipes r ON r.id = f.id ORDER BY f.createdAt DESC"
    )) as any[];
    const filled = await Promise.all(
      rows.map(async (x) => {
        if (x.title && x.thumbnail) return x;
        try {
          const data = await mealdb.lookup(x.id);
          const m = data?.meals?.[0];
          return {
            id: x.id,
            title: m?.strMeal || x.id,
            thumbnail: m?.strMealThumb || null,
          };
        } catch {
          return { id: x.id, title: x.id, thumbnail: null };
        }
      })
    );
    setItems(filled);
    setLoading(false);
  }, [selectAll]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load();
      return () => {};
    }, [load])
  );
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900 p-4">
      <Text className="text-2xl font-bold dark:text-white">Favorites</Text>
      <View className="mt-3">
        {loading ? (
          <View className="items-center justify-center h-20">
            <ActivityIndicator size="large" color="#f97316" />
          </View>
        ) : items.length > 0 ? (
          items.map((x) => (
            <RecipeCard
              key={x.id}
              id={x.id}
              title={x.title}
              thumbnail={x.thumbnail}
            />
          ))
        ) : (
          <Text className="mt-2 text-gray-600 dark:text-gray-300">
            Your saved recipes will appear here.
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}
