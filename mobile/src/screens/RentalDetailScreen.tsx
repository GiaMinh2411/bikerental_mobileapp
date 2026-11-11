import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import {
  fetchRentalDetail,
  transitionRental,
  clearDataError,
  clearActionMessage,
} from "../slices/data";
import { Button, Card, StatusBadge, ErrorBanner } from "../components/ui";
import { colors } from "../theme/config";
import { formatVND, formatDateTime, getImageUrl } from "../utils/format";

export const RentalDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const rentalId = Number(route.params?.id);

  const {
    currentRental,
    isActionLoading,
    error,
    actionSuccessMessage,
  } = useAppSelector((state) => state.data);

  useEffect(() => {
    dispatch(clearDataError());
    dispatch(clearActionMessage());
    if (rentalId) {
      dispatch(fetchRentalDetail(rentalId));
    }
  }, [dispatch, rentalId]);

  if (isActionLoading && !currentRental) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!currentRental) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.textMuted }}>Không tìm thấy đơn thuê.</Text>
      </View>
    );
  }

  const handleAction = (action: "cancel" | "pickup" | "return") => {
    dispatch(clearDataError());
    dispatch(transitionRental({ id: currentRental.id, action }));
  };

  const imagePath =
    currentRental.bike?.model?.images?.[0]?.path ||
    `/media/bike-${currentRental.bike?.bike_model_id}.webp`;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 640 }}>
        {/* SUCCESS MESSAGE */}
        {actionSuccessMessage && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={styles.successText}>{actionSuccessMessage}</Text>
          </View>
        )}

        {/* STATUS CARD */}
        <Card style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View>
              <Text style={styles.rentalCode}>Mã đơn: #{currentRental.id}</Text>
              <Text style={styles.bikeCode}>
                Mã xe: {currentRental.bike?.code}
              </Text>
            </View>
            <StatusBadge status={currentRental.status} />
          </View>

          {currentRental.status === "COMPLETED" && (
            <View style={styles.paidBadgeRow}>
              <Ionicons
                name="checkmark-done-circle"
                size={18}
                color={colors.success}
              />
              <Text style={styles.paidBadgeText}>Đã thanh toán mô phỏng</Text>
            </View>
          )}
        </Card>

        {/* BIKE & STATION CARD */}
        <Card style={styles.sectionCard}>
          <View style={styles.bikeRow}>
            <Image
              source={{ uri: getImageUrl(imagePath) }}
              style={styles.bikeThumb}
              resizeMode="contain"
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.bikeName}>
                {currentRental.bike?.model?.name}
              </Text>
              <Text style={styles.bikeBrand}>
                {currentRental.bike?.model?.brand}
              </Text>
              <Text style={styles.rateText}>
                {formatVND(currentRental.hourly_rate)}/giờ
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons name="log-in" size={18} color={colors.primary} />
            <View style={{ marginLeft: 8, flex: 1 }}>
              <Text style={styles.infoLabel}>Trạm nhận xe:</Text>
              <Text style={styles.infoValue}>
                {currentRental.pickup?.name} ({currentRental.pickup?.address})
              </Text>
            </View>
          </View>

          {currentRental.return_station && (
            <View style={[styles.infoRow, { marginTop: 8 }]}>
              <Ionicons name="log-out" size={18} color={colors.primary} />
              <View style={{ marginLeft: 8, flex: 1 }}>
                <Text style={styles.infoLabel}>Trạm trả xe:</Text>
                <Text style={styles.infoValue}>
                  {currentRental.return_station.name} (
                  {currentRental.return_station.address})
                </Text>
              </View>
            </View>
          )}
        </Card>

        {/* TIME CARD */}
        <Card style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Thời gian thuê</Text>

          <View style={styles.timeGrid}>
            <View style={styles.timeCol}>
              <Text style={styles.timeLabel}>Bắt đầu dự kiến</Text>
              <Text style={styles.timeValue}>
                {formatDateTime(currentRental.planned_start_at)}
              </Text>
            </View>
            <View style={styles.timeCol}>
              <Text style={styles.timeLabel}>Kết thúc dự kiến</Text>
              <Text style={styles.timeValue}>
                {formatDateTime(currentRental.planned_end_at)}
              </Text>
            </View>
          </View>

          {currentRental.actual_start_at && (
            <View style={[styles.timeGrid, { marginTop: 10 }]}>
              <View style={styles.timeCol}>
                <Text style={styles.timeLabel}>Bắt đầu thực tế</Text>
                <Text style={[styles.timeValue, { color: colors.primary }]}>
                  {formatDateTime(currentRental.actual_start_at)}
                </Text>
              </View>
              {currentRental.actual_end_at && (
                <View style={styles.timeCol}>
                  <Text style={styles.timeLabel}>Kết thúc thực tế</Text>
                  <Text style={[styles.timeValue, { color: colors.primary }]}>
                    {formatDateTime(currentRental.actual_end_at)}
                  </Text>
                </View>
              )}
            </View>
          )}
        </Card>

        {/* BILLING CARD */}
        <Card style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Chi phí thuê xe</Text>

          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Đơn giá theo giờ:</Text>
            <Text style={styles.billingValue}>
              {formatVND(currentRental.hourly_rate)}/giờ
            </Text>
          </View>

          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Chi phí tạm tính:</Text>
            <Text style={styles.billingValue}>
              {formatVND(currentRental.estimated_total)}
            </Text>
          </View>

          {currentRental.final_total !== null && (
            <View style={[styles.billingRow, { marginTop: 6 }]}>
              <Text style={styles.finalTotalLabel}>Tổng tiền thực tế:</Text>
              <Text style={styles.finalTotalValue}>
                {formatVND(currentRental.final_total)}
              </Text>
            </View>
          )}
        </Card>

        {error ? <ErrorBanner message={error} /> : null}

        {/* ACTION BUTTONS */}
        <View style={styles.actionContainer}>
          {currentRental.status === "BOOKED" && (
            <>
              <Button
                title="Nhận xe mô phỏng"
                icon="bicycle"
                loading={isActionLoading}
                onPress={() => handleAction("pickup")}
                size="lg"
                style={{ marginBottom: 10 }}
              />
              <Button
                title="Hủy đơn"
                variant="danger"
                icon="close"
                loading={isActionLoading}
                onPress={() => handleAction("cancel")}
                size="md"
              />
            </>
          )}

          {currentRental.status === "ONGOING" && (
            <Button
              title="Trả xe và thanh toán mô phỏng"
              icon="checkmark-done"
              loading={isActionLoading}
              onPress={() => handleAction("return")}
              size="lg"
            />
          )}

          {(currentRental.status === "COMPLETED" ||
            currentRental.status === "CANCELLED") && (
            <Button
              title="Đặt xe khác"
              variant="outline"
              icon="bicycle"
              onPress={() => navigation.navigate("ModelsTab")}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.successLight,
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
    gap: 8,
  },
  successText: {
    color: colors.success,
    fontSize: 14,
    fontWeight: "700",
  },
  statusCard: {
    marginBottom: 14,
  },
  statusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rentalCode: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  bikeCode: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 2,
  },
  paidBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    backgroundColor: colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    alignSelf: "flex-start",
    gap: 6,
  },
  paidBadgeText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: "700",
  },
  sectionCard: {
    marginBottom: 14,
  },
  bikeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  bikeThumb: {
    width: 80,
    height: 56,
    aspectRatio: 1.43,
    backgroundColor: "#F7FAF8",
    borderRadius: 8,
    resizeMode: "contain",
  },
  bikeName: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  bikeBrand: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  rateText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  infoValue: {
    fontSize: 13,
    color: colors.text,
    fontWeight: "600",
    marginTop: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 10,
  },
  timeGrid: {
    flexDirection: "row",
    backgroundColor: colors.borderLight,
    borderRadius: 8,
    padding: 10,
    gap: 12,
  },
  timeCol: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  timeValue: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginTop: 2,
  },
  billingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  billingLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  billingValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  finalTotalLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  finalTotalValue: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.primary,
  },
  actionContainer: {
    marginTop: 10,
  },
});

