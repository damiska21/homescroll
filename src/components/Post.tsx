import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type PostProps = {
  id: number;
  type: string;
  title: string;
  date: string;
  desc: string;
  onPress?: () => void;
};

export default function Post({
  id,
  type,
  title,
  date,
  desc,
  onPress,
}: PostProps) {
  let sourceLabel: string;
  switch (type) {
    case "yt":
      sourceLabel = "▶ VIDEO";
      break;
    case "rss":
      sourceLabel = "RSS";
      break;
    case "unknown":
      sourceLabel = "?";
      break;
    default:
      sourceLabel = type.toUpperCase();
      break;
  }

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }

    router.push({ pathname: "/pages/feedDetail", params: { id: String(id) } });
  };

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handlePress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <Text style={styles.source}>{sourceLabel}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text numberOfLines={3} style={styles.description}>
        {desc}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderColor: "#e8e8ed",
    borderRadius: 14,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 7,
    padding: 16,
    shadowColor: "#172033",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  pressed: {
    opacity: 0.82,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  source: {
    backgroundColor: "#eef2ff",
    borderRadius: 6,
    color: "#4f46e5",
    fontSize: 11,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  date: {
    color: "#858b98",
    fontSize: 12,
  },
  title: {
    color: "#202431",
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
    marginBottom: 6,
  },
  description: {
    color: "#606674",
    fontSize: 14,
    lineHeight: 20,
  },
});
