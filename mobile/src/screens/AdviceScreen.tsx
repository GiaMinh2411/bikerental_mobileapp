import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchAdvice, clearDataError } from "../slices/data";
import { Button, Input, Card, BikeCard, ErrorBanner } from "../components/ui";
import { colors } from "../theme/config";

const PURPOSES = [
  "Đi dạo công viên, hóng gió",
  "Đi làm hàng ngày",
  "Rèn luyện thể thao tốc độ",
  "Leo núi dốc địa hình",
  "Đi hai người lãng mạn",
  "Chở em bé đi dạo",
  "Đi du lịch touring xa",
  "Gấp gọn mang lên tàu điện",
];

export const AdviceScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const { stations, advice, isLoadingAdvice, error } = useAppSelector(
    (state) => state.data
  );

  const [purpose, setPurpose] = useState("Đi dạo");
  const [budget, setBudget] = useState("100000");
  const [stationId, setStationId] = useState(6); // Default 6 as in tests
  const [durationHours, setDurationHours] = useState(2);

  const handleSearchAdvice = () => {
    dispatch(clearDataError());
    const start = new Date(Date.now() + 15 * 60000);
    const end = new Date(+start + durationHours * 3600000);

    dispatch(
      fetchAdvice({
        purpose: purpose.trim() || "Đi dạo",
        budget: parseInt(budget, 10) || 100000,
        station_id: stationId,
        start: start.toISOString(),
        end: end.toISOString(),
      })
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 700 }}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.badge}>
            <Ionicons name="sparkles" size={16} color={colors.primary} />
            <Text style={styles.badgeText}>Trợ lý AI tư vấn</Text>
          </View>
          <Text style={styles.title}>Tìm chiếc xe hoàn hảo cho bạn</Text>
          <Text style={styles.subtitle}>
            Nhập nhu cầu di chuyển, AI sẽ phân tích và chọn ra những mẫu xe tối ưu nhất từ hệ thống.
          </Text>
        </View>

        {/* FORM */}
        <Card>
          <Text style={styles.sectionTitle}>Mục đích chuyến đi</Text>
          <Input
            value={purpose}
            onChangeText={setPurpose}
            placeholder="Ví dụ: Đi dạo phố, chở người yêu, đi làm..."
          />

          <View style={styles.chipRow}>
            {PURPOSES.map((p) => (
              <TouchableOpacity
                key={p}
                accessibilityRole="button"
                style={[
                  styles.purposeChip,
                  purpose === p && styles.purposeChipActive,
                ]}
                onPress={() => setPurpose(p)}
              >
                <Text
                  style={[
                    styles.purposeChipText,
                    purpose === p && styles.purposeChipTextActive,
                  ]}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { marginTop: 14 }]}>
            Ngân sách tối đa mỗi giờ (VNĐ)
          </Text>
          <Input
            value={budget}
            onChangeText={setBudget}
            keyboardType="numeric"
            placeholder="100000"
          />

          <Text style={[styles.sectionTitle, { marginTop: 6 }]}>
            Trạm nhận xe mong muốn
          </Text>
          <View style={styles.stationChips}>
            {stations.map((st) => (
              <TouchableOpacity
                key={st.id}
                accessibilityRole="button"
                style={[
                  styles.stationChip,
                  stationId === st.id && styles.stationChipActive,
                ]}
                onPress={() => setStationId(st.id)}
              >
                <Text
                  style={[
                    styles.stationChipText,
                    stationId === st.id && styles.stationChipTextActive,
                  ]}
                >
                  {st.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            title="Tìm xe phù hợp"
            icon="sparkles"
            onPress={handleSearchAdvice}
            loading={isLoadingAdvice}
            size="lg"
            style={{ marginTop: 20 }}
          />
        </Card>

        {error ? <ErrorBanner message={error} /> : null}

        {/* RESULTS */}
        {advice && (
          <View style={styles.resultContainer}>
            <View style={styles.resultHeader}>
              <View
                style={[
                  styles.modeBadge,
                  advice.mode === "Gợi ý AI"
                    ? styles.aiMode
                    : styles.filterMode,
                ]}
              >
                <Ionicons
                  name={advice.mode === "Gợi ý AI" ? "sparkles" : "filter"}
                  size={14}
                  color={
                    advice.mode === "Gợi ý AI"
                      ? colors.primary
                      : colors.textMuted
                  }
                />
                <Text
                  style={[
                    styles.modeText,
                    advice.mode === "Gợi ý AI"
                      ? styles.aiModeText
                      : styles.filterModeText,
                  ]}
                >
                  {advice.mode}
                </Text>
              </View>
              <Text style={styles.explanationText}>{advice.explanation}</Text>
            </View>

            {advice.models.length === 0 ? (
              <Card style={{ alignItems: "center", padding: 24 }}>
                <Ionicons
                  name="alert-circle-outline"
                  size={40}
                  color={colors.textSubtle}
                />
                <Text style={{ marginTop: 8, color: colors.textMuted }}>
                  Không có xe nào phù hợp với ngân sách và trạm đã chọn.
                </Text>
              </Card>
            ) : (
              advice.models.map((model) => (
                <BikeCard
                  key={model.id}
                  model={model}
                  onPress={() =>
                    navigation.navigate("ModelDetail", { id: model.id })
                  }
                />
              ))
            )}
          </View>
        )}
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
    marginBottom: 20,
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
    fontSize: 24,
    fontWeight: "900",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  purposeChip: {
    backgroundColor: colors.borderLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  purposeChipActive: {
    backgroundColor: colors.primary,
  },
  purposeChipText: {
    fontSize: 12,
    color: colors.text,
    fontWeight: "600",
  },
  purposeChipTextActive: {
    color: colors.white,
  },
  stationChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  stationChip: {
    backgroundColor: colors.borderLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  stationChipActive: {
    backgroundColor: colors.primary,
  },
  stationChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  stationChipTextActive: {
    color: colors.white,
  },
  resultContainer: {
    marginTop: 20,
  },
  resultHeader: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  modeBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
    gap: 6,
  },
  aiMode: {
    backgroundColor: colors.primaryLight,
  },
  aiModeText: {
    color: colors.primary,
    fontWeight: "800",
    fontSize: 12,
  },
  filterMode: {
    backgroundColor: colors.borderLight,
  },
  filterModeText: {
    color: colors.textMuted,
    fontWeight: "800",
    fontSize: 12,
  },
  modeText: {
    fontSize: 12,
  },
  explanationText: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 18,
  },
});

