import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchModelDetail, toggleFavorite } from "../slices/data";
import { Button, Card, Badge } from "../components/ui";
import { colors } from "../theme/config";
import api from "../services/api";
import { formatVND, getImageUrl, formatDateTime } from "../utils/format";

export const ModelDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const modelId = Number(route.params?.id);

  const { currentModel, favorites, isActionLoading } = useAppSelector(
    (state) => state.data
  );
  const { token } = useAppSelector((state) => state.session);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [reviewsData, setReviewsData] = useState<{
    reviews: any[];
    average: number;
    count: number;
  } | null>(null);

  useEffect(() => {
    if (modelId) {
      dispatch(fetchModelDetail(modelId));
      api
        .get(`/models/${modelId}/reviews`)
        .then((res) => setReviewsData(res.data))
        .catch(() => {});
    }
  }, [dispatch, modelId]);

  if (isActionLoading || !currentModel || currentModel.id !== modelId) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const isFav = favorites.some((f) => f.id === currentModel.id);

  const minPrice =
    currentModel.bikes && currentModel.bikes.length > 0
      ? Math.min(...currentModel.bikes.map((b) => b.price_per_hour))
      : 20000;

  const images =
    currentModel.images && currentModel.images.length > 0
      ? currentModel.images
      : [{ id: 0, path: `/media/bike-${currentModel.id}.webp`, alt_text: currentModel.name, sort_order: 1 }];

  let parsedSpecs: Record<string, string> = {};
  try {
    parsedSpecs = JSON.parse(currentModel.specifications);
  } catch {
    parsedSpecs = { "Thông số": currentModel.specifications || "Tiêu chuẩn" };
  }

  // Stations that have this bike
  const availableStations = currentModel.bikes
    ? Array.from(
        new Map(
          currentModel.bikes
            .filter((b) => b.status === "ACTIVE" && b.station)
            .map((b) => [b.station_id, b.station!])
        ).values()
      )
    : [];

  const defaultStationId =
    availableStations.length > 0 ? availableStations[0].id : 1;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.contentWrapper}>
          {/* IMAGE CAROUSEL / DISPLAY */}
          <View style={styles.imageCard}>
            <Image
              source={{ uri: getImageUrl(images[selectedImageIndex]?.path) }}
              style={styles.mainImage}
              resizeMode="contain"
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Yêu thích xe này"
              style={styles.favFloatingBtn}
              onPress={() => {
                if (!token) {
                  navigation.navigate("Auth", {
                    promptMessage:
                      "Vui lòng đăng nhập để lưu xe vào danh sách yêu thích.",
                  });
                  return;
                }
                dispatch(
                  toggleFavorite({ model: currentModel, isFavorite: isFav })
                );
              }}
            >
              <Ionicons
                name={isFav ? "heart" : "heart-outline"}
                size={26}
                color={isFav ? colors.error : colors.textSubtle}
              />
            </TouchableOpacity>

            {images.length > 1 && (
              <View style={styles.thumbnailRow}>
                {images.map((img, idx) => (
                  <TouchableOpacity
                    key={img.id || idx}
                    accessibilityRole="button"
                    onPress={() => setSelectedImageIndex(idx)}
                    style={[
                      styles.thumbnailBtn,
                      selectedImageIndex === idx && styles.thumbnailBtnActive,
                    ]}
                  >
                    <Image
                      source={{ uri: getImageUrl(img.path) }}
                      style={styles.thumbnailImg}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* BASIC INFO */}
          <Card style={styles.infoCard}>
            <View style={styles.titleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.brandText}>{currentModel.brand}</Text>
                <Text style={styles.titleText}>{currentModel.name}</Text>
              </View>
              <Badge label={currentModel.type?.name || "Xe đạp"} />
            </View>

            {/* MIOTO-STYLE HIGHLIGHT TAGS */}
            <View style={styles.featurePillsRow}>
              <View style={styles.featureGreenPill}>
                <Ionicons name="shield-checkmark" size={13} color="#008E44" />
                <Text style={styles.featureGreenPillText}>Miễn cọc tiền mặt</Text>
              </View>
              <View style={styles.featureMutedPill}>
                <Ionicons name="qr-code-outline" size={13} color="#475569" />
                <Text style={styles.featureMutedPillText}>Khóa QR tự động</Text>
              </View>
              <View style={styles.featureMutedPill}>
                <Ionicons name="checkmark-done" size={13} color="#475569" />
                <Text style={styles.featureMutedPillText}>Kèm nón bảo hiểm</Text>
              </View>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Giá thuê snapshot: </Text>
              <Text style={styles.priceAmount}>{formatVND(minPrice)}</Text>
              <Text style={styles.priceUnit}>/giờ</Text>
            </View>

            {/* PACKAGE DISCOUNTS ROW */}
            <View style={styles.packagesCard}>
              <View style={styles.packageItem}>
                <Text style={styles.packageTitle}>Thuê 1 giờ</Text>
                <Text style={styles.packagePrice}>{formatVND(minPrice)}</Text>
              </View>
              <View style={styles.packageDivider} />
              <View style={styles.packageItem}>
                <Text style={styles.packageTitle}>Gói 4 giờ (-15%)</Text>
                <Text style={[styles.packagePrice, { color: colors.primary }]}>
                  {formatVND(Math.round(minPrice * 4 * 0.85))}
                </Text>
              </View>
              <View style={styles.packageDivider} />
              <View style={styles.packageItem}>
                <Text style={styles.packageTitle}>Gói 1 ngày (-25%)</Text>
                <Text style={[styles.packagePrice, { color: "#EA580C" }]}>
                  {formatVND(Math.round(minPrice * 8 * 0.75))}
                </Text>
              </View>
            </View>

            <Text style={styles.descriptionText}>{currentModel.description}</Text>
          </Card>

          {/* SPECIFICATIONS */}
          <Card style={styles.infoCard}>
            <Text style={styles.cardHeader}>Thông số kỹ thuật</Text>
            <View style={styles.specsGrid}>
              {Object.entries(parsedSpecs).map(([key, val]) => (
                <View key={key} style={styles.specItem}>
                  <Text style={styles.specKey}>{key}</Text>
                  <Text style={styles.specValue}>{String(val)}</Text>
                </View>
              ))}
            </View>
          </Card>

          {/* AVAILABILITY AT STATIONS */}
          <Card style={styles.infoCard}>
            <Text style={styles.cardHeader}>
              Trạm hiện có mẫu xe này ({availableStations.length})
            </Text>
            {availableStations.length === 0 ? (
              <Text style={styles.emptyStationText}>
                Hiện mẫu xe này đang được thuê hoặc đang bảo dưỡng tại trạm.
              </Text>
            ) : (
              availableStations.map((station) => (
                <View key={station.id} style={styles.stationItem}>
                  <Ionicons
                    name="location-sharp"
                    size={20}
                    color={colors.primary}
                  />
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text style={styles.stationItemName}>{station.name}</Text>
                    <Text style={styles.stationItemAddress}>
                      {station.address}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </Card>

          {/* CUSTOMER REVIEWS */}
          <Card style={styles.infoCard}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <Text style={styles.cardHeader}>
                Đánh giá từ khách hàng ({reviewsData?.count ?? 0})
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Ionicons name="star" size={16} color="#F59E0B" />
                <Text style={{ fontSize: 15, fontWeight: "700", color: colors.text }}>
                  {reviewsData?.average ? reviewsData.average.toFixed(1) : "5.0"}
                </Text>
              </View>
            </View>

            {reviewsData && reviewsData.reviews.length > 0 ? (
              reviewsData.reviews.map((rev: any) => (
                <View
                  key={rev.id}
                  style={{
                    paddingVertical: 10,
                    borderTopWidth: 1,
                    borderTopColor: colors.borderLight,
                  }}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontSize: 13, fontWeight: "600", color: colors.text }}>
                      {rev.user?.full_name || "Khách thuê xe"}
                    </Text>
                    <View style={{ flexDirection: "row", gap: 2 }}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Ionicons
                          key={s}
                          name="star"
                          size={12}
                          color={s <= rev.rating ? "#F59E0B" : colors.border}
                        />
                      ))}
                    </View>
                  </View>
                  <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 4, lineHeight: 18 }}>
                    {rev.content}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyStationText}>
                Chưa có đánh giá nào cho mẫu xe này. Hãy là người đầu tiên trải nghiệm và để lại nhận xét!
              </Text>
            )}
          </Card>
        </View>
      </ScrollView>

      {/* BOTTOM ACTION BAR */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomBarInner}>
          <View>
            <Text style={styles.bottomPriceLabel}>Đơn giá từ</Text>
            <Text style={styles.bottomPriceAmount}>
              {formatVND(minPrice)}/giờ
            </Text>
          </View>
          <Button
            title="Chọn giờ thuê"
            size="lg"
            onPress={() => {
              const targetStation = route.params?.selectedStation || defaultStationId;
              if (!token) {
                navigation.navigate("Auth", {
                  returnTo: "Booking",
                  modelId: currentModel.id,
                  stationId: targetStation,
                  promptMessage:
                    "Vui lòng đăng nhập hoặc tạo tài khoản để tiếp tục đặt thuê chiếc xe này.",
                });
                return;
              }
              navigation.navigate("Booking", {
                modelId: currentModel.id,
                stationId: targetStation,
              });
            }}
            style={{ minWidth: 180 }}
          />
        </View>
      </View>
    </View>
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
    paddingBottom: 100,
    alignItems: "center",
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 800,
  },
  imageCard: {
    backgroundColor: "#F2F1ED",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    marginBottom: 16,
    position: "relative",
    alignItems: "center",
  },
  mainImage: {
    width: "100%",
    aspectRatio: 1.5,
  },
  favFloatingBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbnailRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  thumbnailBtn: {
    width: 60,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbnailBtnActive: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  thumbnailImg: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  infoCard: {
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  brandText: {
    fontSize: 13,
    color: colors.textSubtle,
    fontWeight: "500",
  },
  titleText: {
    fontSize: 22,
    fontWeight: "600",
    color: colors.text,
    marginTop: 2,
  },
  featurePillsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    flexWrap: "wrap",
  },
  featureGreenPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  featureGreenPillText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.primary,
    marginLeft: 4,
  },
  featureMutedPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  featureMutedPillText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
    marginLeft: 4,
  },
  packagesCard: {
    flexDirection: "row",
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: 12,
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  packageItem: {
    flex: 1,
    alignItems: "center",
  },
  packageTitle: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "500",
    marginBottom: 2,
  },
  packagePrice: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  packageDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 12,
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 14,
    color: colors.textMuted,
  },
  priceAmount: {
    fontSize: 22,
    fontWeight: "600",
    color: colors.primary,
  },
  priceUnit: {
    fontSize: 14,
    color: colors.textMuted,
    marginLeft: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 12,
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  specItem: {
    width: "48.5%",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: 12,
    borderRadius: 8,
  },
  specKey: {
    fontSize: 12,
    color: colors.textSubtle,
    fontWeight: "500",
  },
  specValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: "600",
    marginTop: 2,
  },
  stationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  stationItemName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  stationItemAddress: {
    fontSize: 13,
    color: colors.textMuted,
  },
  emptyStationText: {
    fontSize: 13,
    color: colors.textSubtle,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  bottomBarInner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: 800,
    width: "100%",
    alignSelf: "center",
  },
  bottomPriceLabel: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  bottomPriceAmount: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
});

