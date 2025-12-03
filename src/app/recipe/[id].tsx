import { useFocusEffect } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSql } from "../../context/SqlProvider";
import { useMealDetails } from "../../hooks/useRecipes";

export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading, error } = useMealDetails(id);
  const meal = data?.meals?.[0];
  const [fav, setFav] = useState(false);
  const { addFavorite, removeFavorite, isFavorite, selectAll, deleteRecipe } =
    useSql();
  const [localRecipe, setLocalRecipe] = useState<any | null>(null);

  const isApiMeal = !!meal;

  useEffect(() => {
    (async () => {
      if (meal?.idMeal) {
        setFav(await isFavorite(meal.idMeal));
      } else if (id) {
        const rows = await selectAll(
          `SELECT id, title, category, area, instructions, ingredients, thumbnail, sourceUrl, youtubeUrl, isUserCreated FROM recipes WHERE id = ? LIMIT 1`,
          [id]
        );
        setLocalRecipe(rows?.[0] || null);
        setFav(await isFavorite(String(id)));
      }
    })();
  }, [meal?.idMeal, id]);

  // Refresh local recipe & favorite state whenever screen gains focus (after editing and coming back)
  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        if (meal?.idMeal) {
          setFav(await isFavorite(meal.idMeal));
        } else if (id) {
          const rows = await selectAll(
            `SELECT id, title, category, area, instructions, ingredients, thumbnail, sourceUrl, youtubeUrl, isUserCreated FROM recipes WHERE id = ? LIMIT 1`,
            [id]
          );

          setLocalRecipe(rows?.[0] || null);
          setFav(await isFavorite(String(id)));
        }
      })();
      return () => {};
    }, [meal?.idMeal, id])
  );

  const toggleFavorite = async () => {
    const targetId = meal?.idMeal || localRecipe?.id;
    if (!targetId) return;
    if (fav) {
      await removeFavorite(targetId);
      setFav(false);
    } else {
      await addFavorite(targetId);
      setFav(true);
    }
  };

  // if (isLoading)
  //   return (
  //     <SafeAreaView className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
  //       <Text className="dark:text-white">Loading...</Text>
  //     </SafeAreaView>
  //   );
  // If API does not have the recipe, try local DB
  if (!meal && !localRecipe)
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
        <Text className="dark:text-white">Error loading recipe.</Text>
      </SafeAreaView>
    );

  const title = meal?.strMeal || localRecipe?.title;
  const thumb = meal?.strMealThumb || localRecipe?.thumbnail;
  const category = meal?.strCategory || localRecipe?.category;
  const area = meal?.strArea || localRecipe?.area;
  const instructions = meal?.strInstructions || localRecipe?.instructions;
  const ingredients = localRecipe?.ingredients as string | undefined;
  const sourceUrl = meal?.strSource || localRecipe?.sourceUrl;
  const youtubeUrl = meal?.strYoutube || localRecipe?.youtubeUrl;
  const isLocalUserRecipe =
    !!localRecipe &&
    (localRecipe.isUserCreated === 1 || localRecipe.isUserCreated === true);
  const targetId = meal?.idMeal || localRecipe?.id;

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView className="flex-1 p-4">
        {thumb ? (
          <Image source={{ uri: thumb }} className="w-full h-56 rounded-lg" />
        ) : null}
        <View className="mt-3 flex-row  items-center justify-between">
          <Text className="text-2xl w-[70%] font-bold  dark:text-white">
            {title}
          </Text>
          <TouchableOpacity
            onPress={toggleFavorite}
            className={`px-3 py-2 rounded ${
              fav ? "bg-red-500" : "bg-orange-500"
            }`}
          >
            <Text className="text-white">
              {fav ? "Remove Favorite" : "Add Favorite"}
            </Text>
          </TouchableOpacity>
        </View>
        {isLocalUserRecipe && (
          <View className="mt-3 flex-row gap-3">
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/add-recipe",
                  params: { id: targetId },
                })
              }
              className="px-3 py-2 rounded bg-blue-600"
            >
              <Text className="text-white">Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={async () => {
                if (!targetId) return;
                await deleteRecipe(targetId);
                router.back();
              }}
              className="px-3 py-2 rounded bg-gray-700"
            >
              <Text className="text-white">Delete</Text>
            </TouchableOpacity>
          </View>
        )}
        {category && (
          <Text className="mt-2 text-gray-600 dark:text-gray-300">
            Category: {category}
          </Text>
        )}
        {area && (
          <Text className="mt-1 text-gray-600 dark:text-gray-300">
            Area: {area}
          </Text>
        )}
        {ingredients && ingredients.trim() !== "" && (
          <View className="mt-4">
            <Text className="text-lg font-semibold dark:text-white mb-2">
              Ingredients
            </Text>
            {ingredients
              .split(/,|\n/) // allow comma or newline separation
              .map((item) => item.trim())
              .filter((item) => item.length > 0)
              .map((item, idx) => (
                <Text
                  key={idx}
                  className="text-base dark:text-gray-200 flex-row"
                >
                  • {item}
                </Text>
              ))}
          </View>
        )}
        {instructions && (
          <View className="mt-6">
            <Text className="text-lg font-semibold dark:text-white mb-2">
              Instructions
            </Text>
            <Text className="text-base dark:text-white whitespace-pre-line">
              {instructions}
            </Text>
          </View>
        )}
        {(sourceUrl || youtubeUrl) && (
          <View className="mt-4 flex-row gap-3">
            {sourceUrl && (
              <TouchableOpacity
                onPress={() => Linking.openURL(sourceUrl)}
                className="px-3 py-2 rounded bg-teal-600"
              >
                <Text className="text-white">Source</Text>
              </TouchableOpacity>
            )}
            {youtubeUrl && (
              <TouchableOpacity
                onPress={() => Linking.openURL(youtubeUrl)}
                className="px-3 py-2 rounded bg-red-600"
              >
                <Text className="text-white">Watch Video</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
}
