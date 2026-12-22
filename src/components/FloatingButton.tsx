import React, { type ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";

type FloatingButtonProps = {
  icon: ReactNode;
  onClick: () => void;
};

export default function FloatingButton({ icon, onClick }: FloatingButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onClick}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: "#4f46e5",
    borderRadius: 28,
    bottom: 24,
    elevation: 6,
    height: 56,
    justifyContent: "center",
    position: "absolute",
    right: 24,
    shadowColor: "#172033",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.24,
    shadowRadius: 5,
    width: 56,
    zIndex: 10,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.96 }],
  },
});
