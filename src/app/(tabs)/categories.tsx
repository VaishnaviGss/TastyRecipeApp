// import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMealCategories } from "../../hooks/useRecipes";

const Categories = () => {
  const categories = useMealCategories();
  // Render grid immediately after categories load; avoid per-image gating to prevent endless spinners
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView className="flex-1 p-4">
        <Text className="text-2xl font-bold dark:text-white">Categories</Text>
        {!categories.data || categories.isLoading ? (
          <View className="mt-6 items-center justify-center h-20">
            <ActivityIndicator size="large" color="#f97316" />
          </View>
        ) : (
          <View className="mt-3 flex-row flex-wrap -mx-1">
            {categories.data.categories.map((c: any) => (
              <View key={c.idCategory} className="w-1/2 px-1 mb-2">
                <TouchableOpacity
                  className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800 shadow"
                  onPress={() => {
                    router.push({
                      pathname: "/search",
                      params: { category: c.strCategory },
                    });
                  }}
                >
                  <Image
                    source={{ uri: c.strCategoryThumb }}
                    className="w-full h-56"
                  />
                  <View className="p-3">
                    <Text
                      className="text-base font-semibold dark:text-white"
                      numberOfLines={2}
                    >
                      {c.strCategory}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Categories;
