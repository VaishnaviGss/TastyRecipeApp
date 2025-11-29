import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSql } from "../../context/SqlProvider";
import { useTheme } from "../../context/ThemeContext";

export default function ProfileScreen() {
  const { colorScheme, toggleColorScheme } = useTheme();
  const { getProfile, setProfile, selectAll } = useSql();
  const [avatar, setAvatar] = useState<string | null>(null);
  const [name, setName] = useState<string>("Vaishnavi");
  const [email, setEmail] = useState<string>("");
  const [bio, setBio] = useState<string>("");
  const [favCount, setFavCount] = useState<number>(0);
  const [myRecipesCount, setMyRecipesCount] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await getProfile();
      if (p) {
        if (p.avatarUri) setAvatar(p.avatarUri);
        if (p.name) setName(p.name);
        if (p.email) setEmail(p.email);
        if (p.bio) setBio(p.bio);
      }
      const favs = await selectAll(`SELECT COUNT(*) as c FROM favorites`);
      setFavCount(favs?.[0]?.c ?? 0);
      const mine = await selectAll(
        `SELECT COUNT(*) as c FROM recipes WHERE isUserCreated = 1`
      );
      setMyRecipesCount(mine?.[0]?.c ?? 0);
    })();
  }, [getProfile]);

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      try {
        setAvatar(res.assets[0].uri);
        await setProfile({ name, avatarUri: res.assets[0].uri, email, bio });
      } catch (e) {
        Alert.alert("Avatar Error", "Could not update avatar. Try again.");
      }
    }
  };

  const takeAvatarPhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!res.canceled && res.assets?.[0]?.uri) {
      try {
        setAvatar(res.assets[0].uri);
        await setProfile({ name, avatarUri: res.assets[0].uri, email, bio });
      } catch (e) {
        Alert.alert("Avatar Error", "Could not update avatar. Try again.");
      }
    }
  };

  return (
    <View className="flex-1 bg-white dark:bg-slate-900 p-6">
      <View className="items-center">
        <TouchableOpacity onPress={pickAvatar}>
          <Image
            source={{ uri: avatar || "https://i.pravatar.cc/150?img=12" }}
            className="w-24 h-24 rounded-full"
          />
        </TouchableOpacity>
        <Text className="mt-3 text-2xl font-bold dark:text-white">{name}</Text>
        <View className="mt-3 flex-row">
          <TouchableOpacity
            onPress={takeAvatarPhoto}
            className="px-3 py-2 rounded bg-orange-500"
          >
            <Text className="text-white">Take Photo</Text>
          </TouchableOpacity>
          <View className="w-3" />
          <TouchableOpacity
            onPress={pickAvatar}
            className="px-3 py-2 rounded bg-slate-300 dark:bg-slate-700"
          >
            <Text className="dark:text-white">Choose Gallery</Text>
          </TouchableOpacity>
        </View>
        <View className="mt-4 w-full">
          <Text className="mb-1 dark:text-white">Display Name</Text>
          <TextInput
            value={name}
            onChangeText={(v) => setName(v)}
            placeholder="Your name"
            className="border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
          />
          <Text className="mt-4 mb-1 dark:text-white">Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="you@example.com"
            className="border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
          />
          <Text className="mt-4 mb-1 dark:text-white">Bio</Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Tell us about your cooking style"
            multiline
            numberOfLines={3}
            className="border rounded px-3 py-2 dark:bg-slate-800 dark:text-white"
          />
        </View>
      </View>

      <View className="mt-6 flex-row justify-between">
        <View className="flex-1 mr-2 p-4 rounded-lg bg-slate-100 dark:bg-slate-800">
          <Text className="text-sm text-gray-600 dark:text-gray-300">
            Favorites
          </Text>
          <Text className="mt-1 text-xl font-semibold dark:text-white">
            {favCount}
          </Text>
        </View>
        <View className="flex-1 ml-2 p-4 rounded-lg bg-slate-100 dark:bg-slate-800">
          <Text className="text-sm text-gray-600 dark:text-gray-300">
            My Recipes
          </Text>
          <Text className="mt-1 text-xl font-semibold dark:text-white">
            {myRecipesCount}
          </Text>
        </View>
      </View>

      <View className="mt-8">
        <Text className="text-lg font-semibold dark:text-white">
          Preferences
        </Text>
        <View className="mt-3 p-4 rounded-lg bg-slate-100 dark:bg-slate-800">
          <View className="flex-row items-center justify-between">
            <Text className="dark:text-white">Theme</Text>
            <TouchableOpacity
              onPress={toggleColorScheme}
              className="px-3 py-2 rounded bg-orange-500"
            >
              <Text className="text-white">
                {colorScheme === "dark" ? "Light" : "Dark"} Mode
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View className="mt-4">
          <TouchableOpacity
            disabled={saving}
            onPress={async () => {
              setSaving(true);
              try {
                await setProfile({ name, avatarUri: avatar, email, bio });
                Alert.alert("Profile Saved", "Your profile has been updated.");
              } catch (e) {
                Alert.alert(
                  "Save Failed",
                  "Could not save profile. Try again."
                );
              } finally {
                setSaving(false);
              }
            }}
            className={`px-3 py-2 rounded ${
              saving ? "bg-blue-400" : "bg-blue-600"
            }`}
          >
            <Text className="text-white text-center font-bold">
              {saving ? "Saving..." : "Save Profile"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
