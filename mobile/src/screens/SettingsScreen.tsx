import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../components/ui";
import { colors } from "../theme/config";
import { API_BASE_URL } from "../services/api";

export const SettingsScreen: React.FC = () => {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 640 }}>
        {/* APP INFO */}
        <Card style={styles.appInfoCard}>
          <View style={styles.logoBadge}>
            <Ionicons name="bicycle" size={32} color={colors.primary} />
          </View>
          <Text style={styles.appTitle}>Bike Rental · 1.0.0</Text>
          <Text style={styles.appSubtitle}>
            Ứng dụng di động thuê xe đạp công cộng thông minh
          </Text>
        </Card>

        {/* POLICIES */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Chính sách thuê xe & Bảng giá</Text>

          <View style={styles.policyRow}>
            <Ionicons name="time" size={18} color={colors.primary} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.policyTitle}>Thời gian thuê tối thiểu</Text>
              <Text style={styles.policyDesc}>
                Tối thiểu 1 giờ, hệ thống tự động làm tròn lên theo mốc giờ kế tiếp.
              </Text>
            </View>
          </View>

          <View style={styles.policyRow}>
            <Ionicons name="lock-closed" size={18} color={colors.primary} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.policyTitle}>Cố định đơn giá (Snapshot)</Text>
              <Text style={styles.policyDesc}>
                Đơn giá được chốt tại thời điểm bạn đặt xe, đảm bảo không bị thay đổi khi giá hệ thống cập nhật.
              </Text>
            </View>
          </View>

          <View style={styles.policyRow}>
            <Ionicons name="alert-circle" size={18} color={colors.warning} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.policyTitle}>Phụ phí quá giờ</Text>
              <Text style={styles.policyDesc}>
                Nếu trả xe muộn hơn thời gian kết thúc dự kiến, thời gian quá hạn được tính với phụ phí 120% đơn giá.
              </Text>
            </View>
          </View>
        </Card>

        {/* SYSTEM & ENVIRONMENT */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Hệ thống & Môi trường</Text>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Máy chủ Backend:</Text>
            <Text style={styles.infoValue}>{API_BASE_URL}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Môi trường:</Text>
            <Text style={styles.infoValue}>Expo SDK 58 / React Native</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Giao diện:</Text>
            <Text style={styles.infoValue}>Tamagui v3 Tokens & Styling</Text>
          </View>
        </Card>

        {/* PROJECT INFO */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Thông tin đồ án</Text>
          <Text style={styles.projectDesc}>
            Dự án Bài tập lớn môn Lập trình Di động. Toàn bộ tính năng nhận xe, trả xe và thanh toán đều là quy trình mô phỏng phục vụ mục đích kiểm thử và đánh giá học tập.
          </Text>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  appInfoCard: {
    alignItems: "center",
    padding: 24,
    marginBottom: 16,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.primary,
  },
  appSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    textAlign: "center",
  },
  card: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 14,
  },
  policyRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  policyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  policyDesc: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    lineHeight: 18,
  },
  infoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  projectDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
  },
});

