import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { createRental } from "../slices/data";
import { Button, Card, ErrorBanner } from "../components/ui";
import { colors } from "../theme/config";
import { formatVND, formatDateTime } from "../utils/format";

export const ConfirmRentalScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();

  const {
    modelId,
    stationId,
    start,
    end,
    hourlyRate,
    estimatedTotal,
    estimatedSubtotal,
    discountAmount,
    couponCode,
  } = route.params || {};

  const { currentModel, stations, isActionLoading, error } = useAppSelector(
    (state) => state.data
  );
  const { token } = useAppSelector((state) => state.session);

  const [paymentMethod, setPaymentMethod] = useState("momo");

  const station = stations.find((s) => s.id === stationId);

  const handleConfirm = async () => {
    if (!token) {
      navigation.navigate("Auth", {
        returnTo: "Booking",
        modelId,
        stationId,
        promptMessage:
          "Vui lòng đăng nhập hoặc tạo tài khoản để hoàn tất đặt xe.",
      });
      return;
    }

    const resultAction = await dispatch(
      createRental({
        model_id: modelId,
        station_id: stationId,
        start,
        end,
        coupon_code: couponCode,
      })
    );

    if (createRental.fulfilled.match(resultAction)) {
      navigation.replace("RentalDetail", { id: resultAction.payload.id });
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 640 }}>
        <Text style={styles.headerTitle}>Xác nhận thông tin đặt xe</Text>
        <Text style={styles.headerSubtitle}>
          Vui lòng kiểm tra lại chi tiết đơn thuê trước khi hoàn tất
        </Text>

        {/* SUMMARY CARD */}
        <Card style={styles.summaryCard}>
          <Text style={styles.cardSectionTitle}>Chi tiết đặt thuê</Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Mẫu xe:</Text>
            <Text style={styles.rowValue}>
              {currentModel?.name || `Xe #${modelId}`}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Trạm nhận xe:</Text>
            <Text style={styles.rowValue}>
              {station?.name || `Trạm #${stationId}`}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Bắt đầu dự kiến:</Text>
            <Text style={styles.rowValue}>{formatDateTime(start)}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Kết thúc dự kiến:</Text>
            <Text style={styles.rowValue}>{formatDateTime(end)}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Đơn giá chốt (snapshot):</Text>
            <Text style={styles.rowValue}>{formatVND(hourlyRate)}/giờ</Text>
          </View>

          {discountAmount && discountAmount > 0 ? (
            <>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Chi phí tạm tính:</Text>
                <Text style={styles.rowValue}>
                  {formatVND(estimatedSubtotal || estimatedTotal + discountAmount)}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={[styles.rowLabel, { color: colors.primary }]}>
                  Mã ưu đãi ({couponCode}):
                </Text>
                <Text style={[styles.rowValue, { color: colors.primary }]}>
                  -{formatVND(discountAmount)}
                </Text>
              </View>
            </>
          ) : null}

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.totalLabel}>Tổng chi phí ước tính:</Text>
            <Text style={styles.totalValue}>{formatVND(estimatedTotal)}</Text>
          </View>
        </Card>

        {/* POLICY NOTES */}
        <Card style={styles.policyCard}>
          <Text style={styles.cardSectionTitle}>Quy tắc và điều khoản thuê</Text>

          <View style={styles.policyItem}>
            <Ionicons name="time-outline" size={18} color={colors.primary} />
            <Text style={styles.policyText}>
              Nhận xe trong khoảng từ 15 phút trước đến 30 phút sau giờ bắt đầu.
            </Text>
          </View>

          <View style={styles.policyItem}>
            <Ionicons name="shield-outline" size={18} color={colors.primary} />
            <Text style={styles.policyText}>
              Đơn giá được chốt cố định tại thời điểm đặt, không bị thay đổi.
            </Text>
          </View>

          <View style={styles.policyItem}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.warning} />
            <Text style={styles.policyText}>
              Phụ phí quá giờ: 120% đơn giá cho thời gian trễ sau giờ dự kiến.
            </Text>
          </View>
        </Card>

        {/* SIMULATED PAYMENT SELECTOR */}
        <Card>
          <Text style={styles.cardSectionTitle}>Phương thức thanh toán mô phỏng</Text>
          <Text style={styles.simulatedNotice}>
            * Ứng dụng bài tập lớn di động: toàn bộ thanh toán chỉ mang tính chất mô phỏng, không thực hiện giao dịch tiền tệ thực.
          </Text>

          <View style={{ gap: 10, marginTop: 12 }}>
            {[
              { id: "momo", name: "Ví MoMo Demo", icon: "wallet" },
              { id: "vnpay", name: "VNPay QR Demo", icon: "qr-code" },
              { id: "cash", name: "Thanh toán tại trạm Demo", icon: "cash" },
            ].map((method) => (
              <TouchableOpacity
                key={method.id}
                accessibilityRole="button"
                style={[
                  styles.payOption,
                  paymentMethod === method.id && styles.payOptionActive,
                ]}
                onPress={() => setPaymentMethod(method.id)}
              >
                <Ionicons
                  name={method.icon as any}
                  size={20}
                  color={
                    paymentMethod === method.id
                      ? colors.primary
                      : colors.textMuted
                  }
                />
                <Text
                  style={[
                    styles.payOptionText,
                    paymentMethod === method.id && styles.payOptionTextActive,
                  ]}
                >
                  {method.name}
                </Text>
                {paymentMethod === method.id && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.primary}
                    style={{ marginLeft: "auto" }}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {error ? <ErrorBanner message={error} /> : null}

        <Button
          title="Xác nhận đặt xe mô phỏng"
          size="lg"
          loading={isActionLoading}
          onPress={handleConfirm}
          style={{ marginTop: 16, marginBottom: 30 }}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: 16,
  },
  summaryCard: {
    padding: 18,
    marginBottom: 14,
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  rowLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.primary,
  },
  policyCard: {
    backgroundColor: colors.primaryLighter,
    borderColor: colors.primaryLight,
    marginBottom: 14,
  },
  policyItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 8,
  },
  policyText: {
    fontSize: 13,
    color: colors.text,
    flex: 1,
    lineHeight: 18,
  },
  simulatedNotice: {
    fontSize: 12,
    color: colors.warning,
    lineHeight: 18,
  },
  payOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
    gap: 12,
  },
  payOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  payOptionText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  payOptionTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
});

