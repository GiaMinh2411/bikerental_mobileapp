import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchStations } from "../slices/data";
import { StationCard, Button } from "../components/ui";
import { StationMap, calculateDistanceKm } from "../components/StationMap";
import { colors, fonts, radii } from "../theme/config";

export const StationsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const isCompact = width < 520;

  const { stations, isLoadingStations } = useAppSelector(
    (state) => state.data
  );

  const [viewMode, setViewMode] = useState<"split" | "map" | "list">("split");
  const [selectedStationId, setSelectedStationId] = useState<number | undefined>(
    undefined
  );
  const [userCoords, setUserCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    dispatch(fetchStations());
  }, [dispatch]);

  const handleFindNearest = () => {
    if (
      Platform.OS !== "web" ||
      typeof navigator === "undefined" ||
      !navigator.geolocation
    ) {
      setGeoStatus("Trình duyệt không hỗ trợ định vị vị trí.");
      return;
    }

    setLocating(true);
    setGeoStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setUserCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setGeoStatus("Đã sắp xếp trạm theo khoảng cách gần bạn nhất.");
      },
      () => {
        setLocating(false);
        // Safe fallback to central District 1 HCMC if user blocks permission
        setUserCoords({ latitude: 10.7769, longitude: 106.7009 });
        setGeoStatus(
          "Chưa cấp quyền GPS — đang tính khoảng cách tạm từ trung tâm Quận 1."
        );
      },
      { timeout: 6000, maximumAge: 60000 }
    );
  };

  const enrichedStations = useMemo(() => {
    const withDist = stations.map((st) => ({
      station: st,
      distanceKm: userCoords
        ? calculateDistanceKm(
            userCoords.latitude,
            userCoords.longitude,
            st.latitude,
            st.longitude
          )
        : undefined,
    }));

    if (userCoords) {
      withDist.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }
    return withDist;
  }, [stations, userCoords]);

  const numColumns = width >= 768 ? 2 : 1;
  const cardWidth: any =
    Platform.OS === "web"
      ? numColumns === 2
        ? "calc((100% - 16px) / 2)"
        : "100%"
      : numColumns === 2
        ? "48.5%"
        : "100%";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 1120 }}>
        {/* HEADER + TOOLBAR */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1, minWidth: 240 }}>
            <Text style={styles.title}>Hệ thống trạm xe đạp</Text>
            <Text style={styles.subtitle}>
              {stations.length} điểm giao nhận mô phỏng tại TP. Hồ Chí Minh, mở cửa
              05:00 – 22:00
            </Text>
          </View>

          <View style={styles.controlsRow}>
            <Button
              title={locating ? "Đang định vị..." : "Tìm trạm gần tôi"}
              variant="outline"
              size="sm"
              icon="locate-outline"
              loading={locating}
              onPress={handleFindNearest}
            />

            <View style={[styles.modeSwitch, isCompact && styles.modeSwitchCompact]}>
              {[
                { key: "split", label: "Bản đồ & Thẻ" },
                { key: "map", label: "Bản đồ" },
                { key: "list", label: "Danh sách" },
              ].map((m) => {
                const active = viewMode === m.key;
                return (
                  <TouchableOpacity
                    key={m.key}
                    accessibilityRole="button"
                    style={[
                      styles.modeBtn,
                      isCompact && styles.modeBtnCompact,
                      active && styles.modeBtnActive,
                    ]}
                    onPress={() => setViewMode(m.key as any)}
                  >
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.modeBtnText,
                        active && styles.modeBtnTextActive,
                      ]}
                    >
                      {m.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {geoStatus && (
          <View style={styles.geoBanner}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={colors.primary}
            />
            <Text style={styles.geoBannerText}>{geoStatus}</Text>
          </View>
        )}

        {isLoadingStations ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 40 }}
          />
        ) : (
          <>
            {(viewMode === "split" || viewMode === "map") &&
              stations.length > 0 && (
                <StationMap
                  stations={stations}
                  selectedStationId={selectedStationId}
                  userCoords={userCoords}
                  height={viewMode === "map" ? 480 : 340}
                  onSelectStation={(st) => setSelectedStationId(st.id)}
                  onOpenStationDetail={(st) =>
                    navigation.navigate("StationDetail", { id: st.id })
                  }
                />
              )}

            {(viewMode === "split" || viewMode === "list") && (
              <View style={styles.grid}>
                {enrichedStations.map(({ station, distanceKm }) => (
                  <View key={station.id} style={{ width: cardWidth }}>
                    <StationCard
                      station={station}
                      distanceKm={distanceKm}
                      onPress={() =>
                        navigation.navigate("StationDetail", { id: station.id })
                      }
                    />
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 48,
  },
  headerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    color: colors.text,
    fontFamily: fonts.sans,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 19,
  },
  controlsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  modeSwitch: {
    flexDirection: "row",
    alignItems: "center",
    height: 36,
    backgroundColor: colors.surfaceRaised,
    padding: 3,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeSwitchCompact: {
    width: "100%",
  },
  modeBtn: {
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  modeBtnCompact: {
    flex: 1,
    paddingHorizontal: 6,
  },
  modeBtnActive: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeBtnText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },
  modeBtnTextActive: {
    color: colors.text,
    fontWeight: "600",
  },
  geoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primaryLighter,
    borderWidth: 1,
    borderColor: "rgba(0, 132, 61, 0.2)",
    borderRadius: radii.control,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
  },
  geoBannerText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "500",
    flex: 1,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "flex-start",
  },
});
