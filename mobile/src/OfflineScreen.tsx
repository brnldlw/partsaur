import { Pressable, StyleSheet, Text, View, useColorScheme } from "react-native";

export function OfflineScreen({ onRetry }: { onRetry: () => void }) {
  const dark = useColorScheme() === "dark";
  const fg = dark ? "#f5f5f4" : "#1c1917";
  const muted = dark ? "#a8a29e" : "#57534e";

  return (
    <View style={[styles.wrap, { backgroundColor: dark ? "#0c0a09" : "#ffffff" }]}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>P</Text>
      </View>
      <Text style={[styles.title, { color: fg }]}>No signal</Text>
      <Text style={[styles.body, { color: muted }]}>
        Partsaur needs an internet connection. Mechanical rooms are rough on signal — try stepping
        out, or switch to Wi-Fi.
      </Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
      >
        <Text style={styles.buttonText}>Try again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: "#ec6a0c",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  badgeText: { color: "#fff", fontSize: 44, fontWeight: "900" },
  title: { fontSize: 28, fontWeight: "900", marginBottom: 8 },
  body: { fontSize: 17, lineHeight: 24, textAlign: "center", marginBottom: 32 },
  button: {
    backgroundColor: "#ec6a0c",
    borderRadius: 12,
    minHeight: 56,
    paddingHorizontal: 40,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "800" },
});
