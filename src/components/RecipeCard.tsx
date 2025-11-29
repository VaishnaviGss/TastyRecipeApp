import { router } from "expo-router";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface Props {
  id: string;
  title: string;
  thumbnail: string;
}

export default function RecipeCard({ id, title, thumbnail }: Props) {
  return (
    <TouchableOpacity
      onPress={() =>
        router.push({
          pathname: "/recipe/[id]",
          params: { id },
        })
      }
      className="bg-white dark:bg-slate-800 rounded-lg overflow-hidden shadow mb-3"
    >
      {thumbnail ? (
        <Image source={{ uri: thumbnail }} className="w-full h-40" />
      ) : null}
      <View className="p-3">
        <Text className="text-base font-semibold dark:text-white">{title}</Text>
      </View>
    </TouchableOpacity>
  );
}
