import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSql } from "../context/SqlProvider";
export default function AddRecipeScreen() {
  const { upsertRecipe, selectAll, ensureTables } = useSql();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [title, setTitle] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [steps, setSteps] = useState("");
  const [thumb, setThumb] = useState<string | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>("");
  const [youtubeUrl, setYoutubeUrl] = useState<string>("");

  useEffect(() => {
    (async () => {
      await ensureTables().catch(() => {});
      if (id) {
        const rows = await selectAll(
          `SELECT id, title, instructions, ingredients, thumbnail, sourceUrl, youtubeUrl FROM recipes WHERE id = ? LIMIT 1`,
          [id]
        );
        const r = rows?.[0];
        if (r) {
          setTitle(r.title || "");
          setSteps(r.instructions || "");
          setIngredients(r.ingredients || "");
          setThumb(r.thumbnail || null);
          setSourceUrl(r.sourceUrl || "");
          setYoutubeUrl(r.youtubeUrl || "");
        }
      }
    })();
  }, [id]);

  const pickImage = async () => {
    // Ensure permission is granted before picking
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setThumb(res.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ["videos", "images"],
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setThumb(res.assets[0].uri);
    }
  };

  const save = async () => {
    try {
      const t = title.trim();
      if (!t) {
        Alert.alert("Title required", "Please enter a recipe title.");
        return;
      }
      await ensureTables().catch(() => {});
      const newId = id ? String(id) : Date.now().toString();
      await upsertRecipe({
        id: newId,
        title: t,
        category: null as any,
        area: null as any,
        instructions: (steps || "").trim(),
        ingredients: (ingredients || "").trim(),
        thumbnail: thumb || undefined,
        sourceUrl: sourceUrl ? sourceUrl.trim() : null,
        youtubeUrl: youtubeUrl ? youtubeUrl.trim() : null,
        isUserCreated: 1,
      });
      const verify = await selectAll(
        `SELECT id FROM recipes WHERE id = ? LIMIT 1`,
        [newId]
      );
      if (!verify || verify.length === 0) {
        Alert.alert(
          "Save failed",
          "The recipe was not saved. Please try again."
        );
        return;
      }
      router.back();
    } catch (e) {
      Alert.alert(
        "Save failed",
        typeof e === "object" && e && (e as any).message
          ? String((e as any).message)
          : "Could not save the recipe. Please try again."
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900 ">
      <ScrollView className="flex-1 p-4">
        <Text className="text-2xl font-bold mb-3 dark:text-white">
          {id ? "Edit Recipe" : "Add Recipe"}
        </Text>

        <TouchableOpacity
          onPress={pickImage}
          className="rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 h-56 items-center justify-center"
        >
          {thumb ? (
            <Image source={{ uri: thumb }} className="w-full h-56" />
          ) : (
            <Text className="text-gray-600 dark:text-gray-300">
              Tap to add a cover image
            </Text>
          )}
        </TouchableOpacity>
        <View className="flex-row mt-2">
          <TouchableOpacity
            onPress={takePhoto}
            className="px-4 py-2 rounded bg-orange-500"
          >
            <Text className="text-white">Take Photo</Text>
          </TouchableOpacity>
          <View className="w-3" />
          <TouchableOpacity
            onPress={pickImage}
            className="px-4 py-2 rounded bg-slate-300 dark:bg-slate-700"
          >
            <Text className="dark:text-white">Choose from Gallery</Text>
          </TouchableOpacity>
        </View>

        <Text className="mt-4 mb-1 dark:text-white">Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Spicy Paneer Wrap"
          className="border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
        />

        <Text className="mt-4 mb-1 dark:text-white">
          Ingredients (comma separated)
        </Text>
        <TextInput
          value={ingredients}
          onChangeText={setIngredients}
          placeholder="Paneer, Tortilla, Lettuce, Sauce"
          className="border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
          multiline
        />

        <Text className="mt-4 mb-1 dark:text-white">Steps</Text>
        <TextInput
          value={steps}
          onChangeText={setSteps}
          placeholder="Write cooking steps here"
          multiline
          numberOfLines={6}
          className="border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
        />

        <Text className="mt-4 mb-1 dark:text-white">Source URL</Text>
        <TextInput
          value={sourceUrl}
          onChangeText={setSourceUrl}
          placeholder="https://example.com/recipe"
          autoCapitalize="none"
          keyboardType="url"
          className="border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
        />

        <Text className="mt-4 mb-1 dark:text-white">YouTube URL</Text>
        <TextInput
          value={youtubeUrl}
          onChangeText={setYoutubeUrl}
          placeholder="https://youtube.com/watch?v=..."
          autoCapitalize="none"
          keyboardType="url"
          className="border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
        />

        <TouchableOpacity
          onPress={save}
          className="mt-6 px-4 py-3 rounded bg-orange-500 mb-10"
        >
          <Text className="text-white text-center font-semibold">
            Save Recipe
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
