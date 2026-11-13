import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchRentals } from "../slices/data";
import { Card, StatusBadge, EmptyState } from "../components/ui";
import { colors } from "../theme/config";
import { formatVND, formatDateTime } from "../utils/format";
import { Rental } from "../types";

export const RentalsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const { rentals, isLoadingRentals } = useAppSelector((state) => state.data);
  const { token } = useAppSelector((state) => state.session);
  const [activeTab, setActiveTab] = useState<"ongoing" | "history">("ongoing");

  useEffect(() => {
    if (token) {
      dispatch(fetchRentals());
    }
  }, [dispatch, token]);

  if (!token) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
        }}
      >
        <View style={{ width: "100%", maxWidth: 500 }}>
          <EmptyState
            title="Bạn chưa đăng nhập"
            description="Vui lòng đăng nhập hoặc tạo tài khoản để theo dõi các chuyến đi đang diễn ra và lịch sử thuê xe."
            icon="calendar-outline"
            actionText="Đăng nhập ngay"
            onAction={() =>
              navigation.navigate("Auth", {
                promptMessage:
                  "Vui lòng đăng nhập để xem danh sách chuyến đi của bạn.",
              })
            }
          />
        </View>
      </View>
    );
  }

  const ongoingRentals = rentals.filter(
    (r) => r.status === "BOOKED" || r.status === "ONGOING"
  );
  const historyRentals = rentals.filter(
    (r) => r.status === "COMPLETED" || r.status === "CANCELLED"
  );

  const displayedList =
    activeTab === "ongoing" ? ongoingRentals : historyRentals;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* TABS */}
      <View style={styles.tabContainer}>
        <View style={styles.tabWrapper}>
          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.tabBtn,
              activeTab === "ongoing" && styles.tabBtnActive,
            ]}
            onPress={() => setActiveTab("ongoing")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "ongoing" && styles.tabTextActive,
              ]}
            >
              Đang diễn ra ({ongoingRentals.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.tabBtn,
              activeTab === "history" && styles.tabBtnActive,
            ]}
            onPress={() => setActiveTab("history")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "history" && styles.tabTextActive,
              ]}
            >
              Lịch sử ({historyRentals.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.listContainer, { alignItems: "center" }]}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingRentals}
            onRefresh={() => {
              dispatch(fetchRentals());
            }}
            colors={[colors.primary]}
          />
        }
      >
        <View style={{ width: "100%", maxWidth: 700 }}>
          {isLoadingRentals && rentals.length === 0 ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginTop: 40 }}
            />
          ) : displayedList.length === 0 ? (
            <EmptyState
              title={
                activeTab === "ongoing"
                  ? "Không có đơn thuê đang diễn ra"
                  : "Chưa có lịch sử chuyến đi"
              }
              description={
                activeTab === "ongoing"
                  ? "Hãy chọn một chiếc xe đạp yêu thích và bắt đầu hành trình xanh ngay!"
                  : "Các chuyến đi đã hoàn thành hoặc đã hủy sẽ hiển thị ở đây."
              }
              actionText="Tìm xe đạp"
              onAction={() => navigation.navigate("ModelsTab")}
            />
          ) : (
            displayedList.map((rental: Rental) => (
              <Card
                key={rental.id}
                style={styles.rentalCard}
                onPress={() =>
                  navigation.navigate("RentalDetail", { id: rental.id })
                }
              >
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rentalCode}>Đơn #{rental.id}</Text>
                    <Text style={styles.bikeName}>
                      {rental.bike?.model?.name || "Xe đạp"}
                    </Text>
                  </View>
                  <StatusBadge status={rental.status} />
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="location"
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={styles.infoText}>
                      Trạm: {rental.pickup?.name}
                    </Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Ionicons name="time" size={16} color={colors.primary} />
                    <Text style={styles.infoText}>
                      {formatDateTime(rental.planned_start_at)} →{" "}
                      {formatDateTime(rental.planned_end_at)}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.priceLabel}>
                    {rental.status === "COMPLETED"
                      ? "Chi phí thực tế:"
                      : "Dự kiến:"}
                  </Text>
                  <Text style={styles.priceValue}>
                    {formatVND(
                      rental.status === "COMPLETED" && rental.final_total !== null
                        ? rental.final_total
                        : rental.estimated_total
                    )}
                  </Text>
                </View>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  tabContainer: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  tabWrapper: {
    flexDirection: "row",
    backgroundColor: colors.borderLight,
    borderRadius: 10,
    padding: 4,
    maxWidth: 700,
    width: "100%",
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: colors.white,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: "700",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  rentalCard: {
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  rentalCode: {
    fontSize: 12,
    color: colors.textSubtle,
    fontWeight: "700",
  },
  bikeName: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
    marginTop: 2,
  },
  cardBody: {
    backgroundColor: colors.borderLight,
    borderRadius: 8,
    padding: 10,
    gap: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    fontSize: 13,
    color: colors.text,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  priceLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.primary,
  },
});
