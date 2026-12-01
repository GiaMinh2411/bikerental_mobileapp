import React from "react";
import { View, StyleSheet, ScrollView, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AiChatBox } from "../components/AiChatBox";
import { colors } from "../theme/config";

export const AdviceScreen: React.FC = () => {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ width: "100%", maxWidth: 700 }}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Tư vấn chọn xe đạp</Text>
          <Text style={styles.subtitle}>
            Mô tả nhu cầu, lộ trình hoặc ngân sách để nhận gợi ý mẫu xe và trạm phù hợp.
          </Text>
        </View>

        {/* AI CHAT BOX (EMBEDDED) */}
        <AiChatBox isOpen={true} mode="embedded" />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 12,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 8,
    gap: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 19,
  },
});
