import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useMealCategories,
  useMealsByCategory,
  useRandomMeal,
} from "../../hooks/useRecipes";

const Index = () => {
  const random = useRandomMeal();
  const categories = useMealCategories();
  const meal = random.data?.meals?.[0];
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const byCategory = useMealsByCategory(selectedCategory || "");

  // Preselect first category and reorder chips so selected appears first
  React.useEffect(() => {
    if (!selectedCategory && categories.data?.categories?.length) {
      setSelectedCategory(categories.data.categories[0].strCategory);
    }
  }, [categories.data, selectedCategory]);
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView className="flex-1">
        <View className="px-4 pt-4">
          <Text className="text-3xl font-extrabold dark:text-white">
            Discover
          </Text>
          <Text className="text-gray-600 dark:text-gray-300 mt-1">
            Handpicked recipes you'll love
          </Text>
        </View>

        {/* Hero Section */}
        {!meal || random.isLoading ? (
          <View className="mt-4 items-center justify-center h-56">
            <ActivityIndicator size="large" color="#f97316" />
          </View>
        ) : (
          <View className="mx-4 mt-4 rounded-2xl overflow-hidden">
            {!heroLoaded && (
              <View className="absolute inset-0 items-center justify-center">
                <ActivityIndicator size="large" color="#f97316" />
              </View>
            )}
            <Image
              source={{ uri: meal.strMealThumb }}
              className="w-full h-56"
              onLoad={() => setHeroLoaded(true)}
            />
            {heroLoaded && (
              <View className="absolute inset-0 bg-black/35 dark:bg-black/40" />
            )}
            {heroLoaded && (
              <View className="absolute bottom-4 left-4 right-4">
                <Text
                  className="text-white text-2xl font-bold"
                  numberOfLines={2}
                >
                  {meal.strMeal}
                </Text>
                <View className="mt-3 flex-row">
                  <TouchableOpacity
                    className="px-4 py-2 rounded-full bg-orange-500"
                    onPress={() =>
                      router.push({
                        pathname: "/recipe/[id]",
                        params: { id: meal.idMeal },
                      })
                    }
                  >
                    <Text className="text-white font-semibold">
                      View Recipe
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Categories */}
        <View className="mt-6">
          <Text className="px-4 text-2xl font-bold dark:text-white">
            Categories
          </Text>
          {!categories.data || categories.isLoading ? (
            <View className="mt-3 items-center justify-center h-20">
              <ActivityIndicator size="small" color="#f97316" />
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mt-3 px-4"
            >
              {(() => {
                const list = categories.data?.categories || [];
                const selected = selectedCategory;
                const reordered = selected
                  ? [
                      ...list.filter((c: any) => c.strCategory === selected),
                      ...list.filter((c: any) => c.strCategory !== selected),
                    ]
                  : list;
                return reordered.map((c: any) => (
                  <TouchableOpacity
                    key={c.idCategory}
                    className={`mr-3 px-4 py-2 rounded-full ${
                      selectedCategory === c.strCategory
                        ? "bg-orange-500"
                        : "bg-slate-100 dark:bg-slate-800"
                    }`}
                    onPress={() => setSelectedCategory(c.strCategory)}
                  >
                    <Text
                      className={
                        selectedCategory === c.strCategory
                          ? "text-white"
                          : "dark:text-white"
                      }
                    >
                      {c.strCategory}
                    </Text>
                  </TouchableOpacity>
                ));
              })()}
            </ScrollView>
          )}
        </View>
        {/* Selected Category Recipes */}
        {selectedCategory && (
          <View className="mt-4 px-4">
            <Text className="text-xl font-bold dark:text-white">
              {selectedCategory} Recipes
            </Text>
            {byCategory.isLoading ? (
              <View className="mt-3 items-center justify-center h-20">
                <ActivityIndicator size="large" color="#f97316" />
              </View>
            ) : (
              <View className="mt-2">
                {byCategory.data?.meals?.map((m: any) => (
                  <TouchableOpacity
                    key={m.idMeal}
                    className="mb-3 rounded-xl overflow-hidden bg-white dark:bg-slate-800 shadow"
                    onPress={() =>
                      router.push({
                        pathname: "/recipe/[id]",
                        params: { id: m.idMeal },
                      })
                    }
                  >
                    <Image
                      source={{ uri: m.strMealThumb }}
                      className="w-full h-56"
                    />
                    <View className="p-3">
                      <Text className="text-base font-semibold dark:text-white">
                        {m.strMeal}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default Index;
