import React, { useEffect, useState, useMemo } from "react";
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
import { StationCard } from "../components/ui";
import { InteractiveStationMap } from "../components/InteractiveStationMap";
import { colors, radii } from "../theme/config";

// Haversine distance in km
function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export const StationsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { stations, isLoadingStations } = useAppSelector(
    (state) => state.data
  );

  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [userCoords, setUserCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<number | undefined>();

  useEffect(() => {
    dispatch(fetchStations());
  }, [dispatch]);

  const handleGetLocation = () => {
    if (Platform.OS === "web" && typeof navigator !== "undefined" && navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsLocating(false);
          setUserCoords({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {
          setIsLocating(false);
          // Default to center Saigon if user denies location
          setUserCoords({
            latitude: 10.7769,
            longitude: 106.7009,
          });
        },
        { timeout: 8000 }
      );
    }
  };

  const stationsWithDistance = useMemo(() => {
    return stations.map((s) => {
      let distanceKm: number | undefined = undefined;
      if (userCoords) {
        distanceKm = calculateDistanceKm(
          userCoords.latitude,
          userCoords.longitude,
          s.latitude,
          s.longitude
        );
      }
      return { ...s, distanceKm };
    });
  }, [stations, userCoords]);

  const sortedStations = useMemo(() => {
    if (!userCoords) return stationsWithDistance;
    return [...stationsWithDistance].sort(
      (a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999)
    );
  }, [stationsWithDistance, userCoords]);

  const numColumns = width >= 768 ? 2 : 1;
  const cardWidth: any = numColumns === 2 ? "48.5%" : "100%";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { alignItems: "center" },
      ]}
    >
      <View style={{ width: "100%", maxWidth: 1000 }}>
        {/* HEADER BAR */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Hệ thống trạm xe đạp</Text>
            <Text style={styles.subtitle}>
              Mạng lưới 6 trạm thông minh tại các trục đường chính và công viên trung tâm TP.HCM
            </Text>
          </View>

          {/* VIEW SWITCHER & GPS ACTION */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Định vị trạm gần nhất"
              style={[
                styles.gpsBtn,
                userCoords && styles.gpsBtnActive,
              ]}
              onPress={handleGetLocation}
            >
              <Ionicons
                name={isLocating ? "sync" : "navigate"}
                size={14}
                color={userCoords ? colors.white : colors.primary}
              />
              <Text
                style={[
                  styles.gpsBtnText,
                  userCoords && styles.gpsBtnTextActive,
                ]}
              >
                {userCoords ? "Đã định vị vị trí" : "Trạm gần tôi nhất"}
              </Text>
            </TouchableOpacity>

            <View style={styles.segmentSwitch}>
              <TouchableOpacity
                accessibilityRole="button"
                style={[
                  styles.segmentBtn,
                  viewMode === "list" && styles.segmentBtnActive,
                ]}
                onPress={() => setViewMode("list")}
              >
                <Ionicons
                  name="grid-outline"
                  size={14}
                  color={viewMode === "list" ? colors.text : colors.textSubtle}
                />
                <Text
                  style={[
                    styles.segmentText,
                    viewMode === "list" && styles.segmentTextActive,
                  ]}
                >
                  Danh sách
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                style={[
                  styles.segmentBtn,
                  viewMode === "map" && styles.segmentBtnActive,
                ]}
                onPress={() => setViewMode("map")}
              >
                <Ionicons
                  name="map-outline"
                  size={14}
                  color={viewMode === "map" ? colors.text : colors.textSubtle}
                />
                <Text
                  style={[
                    styles.segmentText,
                    viewMode === "map" && styles.segmentTextActive,
                  ]}
                >
                  Bản đồ
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* INTERACTIVE MAP PREVIEW */}
        {viewMode === "map" && (
          <View style={{ marginBottom: 20 }}>
            <InteractiveStationMap
              stations={stations}
              selectedStationId={selectedStationId}
              onSelectStation={(id) => {
                setSelectedStationId(id);
                navigation.navigate("StationDetail", { id });
              }}
              userCoords={userCoords}
              height={width >= 768 ? 440 : 340}
            />
          </View>
        )}

        {/* LOADING INDICATOR */}
        {isLoadingStations ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 40 }}
          />
        ) : (
          <View style={styles.grid}>
            {sortedStations.map((station) => (
              <View key={station.id} style={{ width: cardWidth }}>
                <StationCard
                  station={station}
                  distanceKm={station.distanceKm}
                  onPress={() =>
                    navigation.navigate("StationDetail", { id: station.id })
                  }
                />
              </View>
            ))}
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
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  gpsBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: radii.tag,
    gap: 6,
  },
  gpsBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  gpsBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  gpsBtnTextActive: {
    color: colors.white,
  },
  segmentSwitch: {
    flexDirection: "row",
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.tag,
    padding: 2,
  },
  segmentBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 6,
    gap: 4,
  },
  segmentBtnActive: {
    backgroundColor: colors.cardBg,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSubtle,
  },
  segmentTextActive: {
    color: colors.text,
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});
