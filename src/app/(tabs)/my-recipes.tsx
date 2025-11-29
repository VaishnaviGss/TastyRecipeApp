import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RecipeCard from "../../components/RecipeCard";
import { useSql } from "../../context/SqlProvider";

const MyRecipe = () => {
  const [items, setItems] = useState<
    { id: string; title: string; thumbnail: string }[]
  >([]);
  const { selectAll } = useSql();
  const load = useCallback(async () => {
    const rows = await selectAll(
      "SELECT id, title, thumbnail FROM recipes WHERE isUserCreated = 1 ORDER BY rowid DESC"
    );
    setItems(rows as any);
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
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
      <View className="p-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold dark:text-white">My Recipes</Text>
          <TouchableOpacity
            className="px-3 py-2 bg-orange-500 rounded"
            onPress={() => router.push("/add-recipe")}
          >
            <Text className="text-white">Add</Text>
          </TouchableOpacity>
        </View>
        <View className="mt-3">
          {items.map((x) => (
            <RecipeCard
              key={x.id}
              id={x.id}
              title={x.title}
              thumbnail={x.thumbnail}
            />
          ))}
          {items.length === 0 && (
            <Text className="mt-2 text-gray-600 dark:text-gray-300">
              You haven't added any recipes yet.
            </Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default MyRecipe;
