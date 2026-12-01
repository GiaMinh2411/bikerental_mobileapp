import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import {
  checkAvailability,
  clearDataError,
  clearQuote,
  fetchCoupons,
  fetchModelDetail,
  fetchStations,
} from "../slices/data";
import { Button, Card, ErrorBanner, Input } from "../components/ui";
import { colors } from "../theme/config";
import { formatVND, formatDateTime } from "../utils/format";

export const BookingScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();

  const {
    currentModel,
    stations,
    coupons,
    searchContext,
    quote,
    isActionLoading,
    error,
  } = useAppSelector((state) => state.data);

  const modelId = Number(route.params?.modelId || 1);
  const initialStationId = Number(
    route.params?.stationId || searchContext.stationId || 1
  );

  const [selectedStationId, setSelectedStationId] =
    useState<number>(initialStationId);
  const [durationHours, setDurationHours] = useState<number>(() => {
    const raw =
      route.params?.durationHours ?? searchContext.durationHours ?? 2;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 1 ? Math.min(24, n) : 2;
  });
  const [couponCode, setCouponCode] = useState<string>(
    route.params?.couponCode || ""
  );

  // Calculate default start (15 mins in future) and end times
  const [startDate, setStartDate] = useState(() => {
    if (route.params?.start) {
      const parsed = new Date(route.params.start);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    const d = new Date();
    d.setMinutes(d.getMinutes() + 15);
    return d;
  });

  const endDate = new Date(startDate.getTime() + durationHours * 3600000);

  useEffect(() => {
    dispatch(clearQuote());
    dispatch(clearDataError());
    dispatch(fetchModelDetail(modelId));
    dispatch(fetchStations());
    dispatch(fetchCoupons());
  }, [dispatch, modelId]);

  useEffect(() => {
    if (
      !route.params?.stationId &&
      !searchContext.stationId &&
      currentModel?.id === modelId &&
      currentModel.bikes?.length
    ) {
      const hasAtCurrent = currentModel.bikes.some(
        (b) => b.station_id === selectedStationId && b.status === "ACTIVE"
      );
      if (!hasAtCurrent) {
        const firstActive = currentModel.bikes.find((b) => b.status === "ACTIVE");
        if (firstActive) setSelectedStationId(firstActive.station_id);
      }
    }
  }, [currentModel, modelId, route.params?.stationId, searchContext.stationId]);

  const handleCheckQuote = () => {
    dispatch(clearDataError());
    dispatch(
      checkAvailability({
        model_id: modelId,
        station_id: selectedStationId,
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        coupon_code: couponCode.trim() || undefined,
      })
    );
  };

  const handleProceedToConfirm = () => {
    navigation.navigate("ConfirmRental", {
      modelId,
      stationId: selectedStationId,
      start: startDate.toISOString(),
      end: endDate.toISOString(),
      hourlyRate: quote?.hourly_rate || 20000,
      estimatedTotal: quote?.estimated_total || 40000,
      estimatedSubtotal: quote?.estimated_subtotal || quote?.estimated_total || 40000,
      discountAmount: quote?.discount_amount || 0,
      couponCode: quote?.coupon_code || couponCode.trim() || undefined,
    });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 700 }}>
        <Text style={styles.pageTitle}>Đặt thuê xe đạp</Text>
        <Text style={styles.pageSubtitle}>
          Chọn thời gian và trạm lấy xe để kiểm tra tình trạng sẵn sàng
        </Text>

        {/* BIKE SUMMARY */}
        {currentModel && (
          <Card style={styles.bikeCard}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={styles.iconCircle}>
                <Ionicons name="bicycle" size={24} color={colors.primary} />
              </View>
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.bikeName}>{currentModel.name}</Text>
                <Text style={styles.bikeType}>
                  {currentModel.brand} · {currentModel.type?.name}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* STATION SELECTOR */}
        <Card>
          <Text style={styles.sectionHeader}>Chọn trạm nhận xe</Text>
          <View style={styles.stationChips}>
            {stations.map((st) => (
              <TouchableOpacity
                key={st.id}
                accessibilityRole="button"
                style={[
                  styles.stationChip,
                  selectedStationId === st.id && styles.stationChipActive,
                ]}
                onPress={() => {
                  setSelectedStationId(st.id);
                  dispatch(clearQuote());
                }}
              >
                <Ionicons
                  name="location"
                  size={14}
                  color={
                    selectedStationId === st.id
                      ? colors.white
                      : colors.primary
                  }
                />
                <Text
                  style={[
                    styles.stationChipText,
                    selectedStationId === st.id && styles.stationChipTextActive,
                  ]}
                >
                  {st.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* TIME & DURATION SELECTOR */}
        <Card>
          <Text style={styles.sectionHeader}>Thời lượng thuê dự kiến</Text>
          <Text style={styles.policyNote}>
            Quy định: Thuê tối thiểu 1 giờ, làm tròn lên theo giờ.
          </Text>

          <View style={styles.durationRow}>
            {[1, 2, 3, 4, 8, 24].map((hours) => (
              <TouchableOpacity
                key={hours}
                accessibilityRole="button"
                style={[
                  styles.durationChip,
                  durationHours === hours && styles.durationChipActive,
                ]}
                onPress={() => {
                  setDurationHours(hours);
                  dispatch(clearQuote());
                }}
              >
                <Text
                  style={[
                    styles.durationChipText,
                    durationHours === hours && styles.durationChipTextActive,
                  ]}
                >
                  {hours >= 24 ? "1 ngày" : `${hours} giờ`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.timePreviewCard}>
            <View style={styles.timePreviewItem}>
              <Text style={styles.timeLabel}>Thời gian bắt đầu:</Text>
              <Text style={styles.timeValue}>
                {formatDateTime(startDate.toISOString())}
              </Text>
            </View>
            <View style={styles.timeDivider} />
            <View style={styles.timePreviewItem}>
              <Text style={styles.timeLabel}>Thời gian kết thúc:</Text>
              <Text style={styles.timeValue}>
                {formatDateTime(endDate.toISOString())}
              </Text>
            </View>
          </View>
        </Card>

        {/* PROMOTION / COUPON SELECTOR */}
        <Card>
          <Text style={styles.sectionHeader}>Mã giảm giá và ưu đãi</Text>
          <Input
            value={couponCode}
            onChangeText={(txt) => {
              setCouponCode(txt.toUpperCase());
              dispatch(clearQuote());
            }}
            placeholder="Nhập mã ưu đãi (ví dụ: XANH20, STUDENT30)"
            style={{ marginBottom: 10 }}
          />
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {(coupons.length > 0
              ? coupons.map((c) => ({
                  code: c.code,
                  label:
                    c.kind === "PERCENT"
                      ? `${c.code} (-${c.value}%)`
                      : `${c.code} (-${formatVND(c.value)})`,
                }))
              : [
                  { code: "XANH20", label: "XANH20 (-20%)" },
                  { code: "WEEKEND4H", label: "WEEKEND4H (-25%)" },
                  { code: "STUDENT30", label: "STUDENT30 (-15.000 đ)" },
                  { code: "EBIKE15", label: "EBIKE15 (-15%)" },
                ]
            ).map((c) => (
              <TouchableOpacity
                key={c.code}
                accessibilityRole="button"
                style={[
                  styles.stationChip,
                  couponCode === c.code && styles.stationChipActive,
                  { paddingVertical: 6, paddingHorizontal: 10 },
                ]}
                onPress={() => {
                  setCouponCode(couponCode === c.code ? "" : c.code);
                  dispatch(clearQuote());
                }}
              >
                <Ionicons
                  name="pricetag-outline"
                  size={12}
                  color={couponCode === c.code ? colors.white : colors.primary}
                />
                <Text
                  style={[
                    styles.stationChipText,
                    couponCode === c.code && styles.stationChipTextActive,
                    { fontSize: 12 },
                  ]}
                >
                  {c.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {error ? <ErrorBanner message={error} /> : null}

        {/* CHECK QUOTE BUTTON */}
        <Button
          title="Kiểm tra lịch và giá"
          icon="calculator"
          onPress={handleCheckQuote}
          loading={isActionLoading}
          size="lg"
          style={{ marginVertical: 12 }}
        />

        {/* QUOTE RESULT */}
        {quote && (
          <Card style={styles.quoteCard}>
            <View style={styles.quoteHeader}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.success}
              />
              <Text style={styles.quoteHeaderText}>Xe đang có sẵn</Text>
            </View>

            <View style={styles.quoteBody}>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteRowLabel}>Số xe còn trống:</Text>
                <Text style={styles.quoteRowValue}>{quote.available} xe</Text>
              </View>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteRowLabel}>Đơn giá theo giờ:</Text>
                <Text style={styles.quoteRowValue}>
                  {formatVND(quote.hourly_rate)}/h
                </Text>
              </View>
              <View style={styles.quoteRow}>
                <Text style={styles.quoteRowLabel}>Thời lượng tính:</Text>
                <Text style={styles.quoteRowValue}>{durationHours} giờ</Text>
              </View>

              {quote.discount_amount && quote.discount_amount > 0 ? (
                <>
                  <View style={styles.quoteRow}>
                    <Text style={styles.quoteRowLabel}>Chi phí tạm tính:</Text>
                    <Text style={styles.quoteRowValue}>
                      {formatVND(quote.estimated_subtotal || quote.estimated_total)}
                    </Text>
                  </View>
                  <View style={styles.quoteRow}>
                    <Text style={[styles.quoteRowLabel, { color: colors.primary }]}>
                      Mã ưu đãi ({quote.coupon_code}):
                    </Text>
                    <Text style={[styles.quoteRowValue, { color: colors.primary, fontWeight: "600" }]}>
                      -{formatVND(quote.discount_amount)}
                    </Text>
                  </View>
                </>
              ) : null}

              <View style={styles.quoteDivider} />
              <View style={styles.quoteRow}>
                <Text style={styles.quoteTotalLabel}>Tổng tiền dự kiến:</Text>
                <Text style={styles.quoteTotalValue}>
                  {formatVND(quote.estimated_total)}
                </Text>
              </View>
            </View>

            <Button
              title="Xem xác nhận đặt thuê"
              icon="arrow-forward"
              iconPosition="right"
              onPress={handleProceedToConfirm}
              size="lg"
              style={{ marginTop: 16 }}
            />
          </Card>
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
  pageTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  pageSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: 16,
  },
  bikeCard: {
    padding: 16,
    marginBottom: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  bikeName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  bikeType: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  policyNote: {
    fontSize: 12,
    color: colors.textSubtle,
    marginBottom: 12,
  },
  stationChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  stationChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  stationChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  stationChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.text,
  },
  stationChipTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  durationRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  durationChip: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 64,
    alignItems: "center",
  },
  durationChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  durationChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.text,
  },
  durationChipTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  timePreviewCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 8,
    padding: 12,
  },
  timePreviewItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timeDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 8,
  },
  timeLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  timeValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  quoteCard: {
    borderColor: colors.primary,
    borderWidth: 1,
    backgroundColor: colors.cardBg,
    padding: 20,
    marginTop: 12,
  },
  quoteHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  quoteHeaderText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
    marginLeft: 8,
  },
  quoteBody: {
    gap: 8,
  },
  quoteRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quoteRowLabel: {
    fontSize: 14,
    color: colors.textMuted,
  },
  quoteRowValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  quoteDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 8,
  },
  quoteTotalLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  quoteTotalValue: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.primary,
  },
});

