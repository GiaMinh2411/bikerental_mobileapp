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
          <View style={styles.badge}>
            <Ionicons name="chatbubble-ellipses-outline" size={14} color={colors.primary} />
            <Text style={styles.badgeText}>Trợ lý AI tư vấn xe</Text>
          </View>
          <Text style={styles.title}>Khung chat gợi ý xe thông minh</Text>
          <Text style={styles.subtitle}>
            Trò chuyện trực tiếp cùng trợ lý AI để nhận đề xuất mẫu xe phù hợp nhất theo mục đích và ngân sách của bạn.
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
