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
import { fetchStationDetail } from "../slices/data";
import { Card, Button, Badge } from "../components/ui";
import { colors } from "../theme/config";
import { formatVND, getImageUrl } from "../utils/format";

export const StationDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const stationId = Number(route.params?.id);

  const { currentStation, isActionLoading } = useAppSelector(
    (state) => state.data
  );

  useEffect(() => {
    if (stationId) {
      dispatch(fetchStationDetail(stationId));
    }
  }, [dispatch, stationId]);

  if (isActionLoading || !currentStation || currentStation.id !== stationId) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const bikes = currentStation.bikes || [];
  const activeBikes = bikes.filter((b) => b.status === "ACTIVE");

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 800 }}>
        <Image
          source={{ uri: getImageUrl(currentStation.image_path || "media/station-park.webp") }}
          style={{ width: "100%", height: 260, borderRadius: 12, marginBottom: 8 }}
          resizeMode="cover"
          accessibilityLabel={`Ảnh AI minh họa trạm ${currentStation.name}`}
        />
        <Text style={{ color: colors.textSubtle, fontSize: 12, marginBottom: 16 }}>
          Ảnh AI minh họa bối cảnh trạm, không phải ảnh chụp địa điểm thực tế.
        </Text>
        {/* STATION HEADER CARD */}
        <Card style={styles.headerCard}>
          <View style={styles.iconWrapper}>
            <Ionicons name="location-sharp" size={32} color={colors.primary} />
          </View>
          <Text style={styles.stationName}>{currentStation.name}</Text>
          <Text style={styles.stationAddress}>{currentStation.address}</Text>

          <View style={styles.coordsRow}>
            <Ionicons name="navigate-outline" size={16} color={colors.textSubtle} />
            <Text style={styles.coordsText}>
              Tọa độ: {currentStation.latitude.toFixed(4)},{" "}
              {currentStation.longitude.toFixed(4)}
            </Text>
          </View>

          <View style={styles.statPills}>
            <View style={styles.statPill}>
              <Text style={styles.statPillNum}>{activeBikes.length}</Text>
              <Text style={styles.statPillLabel}>Xe sẵn sàng</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statPillNum}>{bikes.length}</Text>
              <Text style={styles.statPillLabel}>Tổng số xe</Text>
            </View>
          </View>

          <Button
            title="Lọc xe tại trạm này"
            icon="filter"
            onPress={() =>
              navigation.navigate("ModelsTab", {
                selectedStation: currentStation.id,
              })
            }
            style={{ marginTop: 16 }}
          />
        </Card>

        {/* BIKES LIST AT THIS STATION */}
        <Text style={styles.sectionTitle}>
          Danh sách xe đang có mặt ({activeBikes.length})
        </Text>

        {activeBikes.length === 0 ? (
          <Card style={{ alignItems: "center", padding: 24 }}>
            <Ionicons name="bicycle-outline" size={48} color={colors.textSubtle} />
            <Text style={{ marginTop: 8, color: colors.textMuted }}>
              Trạm hiện không có xe nào trống.
            </Text>
          </Card>
        ) : (
          activeBikes.map((bike) => (
            <Card key={bike.id} style={styles.bikeRowCard}>
              <View style={styles.bikeRowInner}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Text style={styles.bikeModelName}>
                      {bike.model?.name || "Xe đạp"}
                    </Text>
                    <Badge
                      label={bike.model?.type?.name || "Tiêu chuẩn"}
                      size="sm"
                    />
                  </View>
                  <Text style={styles.bikeCode}>Mã định danh: {bike.code}</Text>
                  <Text style={styles.bikePrice}>
                    {formatVND(bike.price_per_hour)}/giờ
                  </Text>
                </View>

                {bike.model && (
                  <Button
                    title={`Xem xe ${bike.model.name}`}
                    size="sm"
                    variant="secondary"
                    onPress={() =>
                      navigation.navigate("ModelDetail", {
                        id: bike.bike_model_id,
                      })
                    }
                  />
                )}
              </View>
            </Card>
          ))
        )}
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
  headerCard: {
    alignItems: "center",
    padding: 24,
    marginBottom: 20,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  stationName: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  stationAddress: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 20,
  },
  coordsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  coordsText: {
    fontSize: 12,
    color: colors.textSubtle,
    marginLeft: 4,
  },
  statPills: {
    flexDirection: "row",
    gap: 16,
    marginTop: 16,
  },
  statPill: {
    backgroundColor: colors.borderLight,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  statPillNum: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.primary,
  },
  statPillLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 12,
    alignSelf: "flex-start",
  },
  bikeRowCard: {
    marginBottom: 10,
    padding: 14,
  },
  bikeRowInner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bikeModelName: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  bikeCode: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 2,
  },
  bikePrice: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
    marginTop: 4,
  },
});

