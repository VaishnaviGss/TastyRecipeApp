import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface Props {
  name: string;
  thumb: string;
  onPress: () => void;
}

export default function CategoryCard({ name, thumb, onPress }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white dark:bg-slate-800 rounded-lg overflow-hidden shadow mb-3 flex-row items-center"
    >
      {thumb ? <Image source={{ uri: thumb }} className="w-16 h-16" /> : null}
      <View className="p-3">
        <Text className="text-base font-semibold dark:text-white">{name}</Text>
      </View>
    </TouchableOpacity>
  );
}
