import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Station } from "../types";
import { colors, fonts, radii } from "../theme/config";
import { Button } from "./ui";

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

interface StationMapProps {
  stations: Station[];
  selectedStationId?: number;
  userCoords?: { latitude: number; longitude: number } | null;
  onSelectStation: (station: Station) => void;
  onOpenStationDetail: (station: Station) => void;
  height?: number;
}

declare global {
  interface Window {
    L?: any;
  }
}

let leafletLoadPromise: Promise<any> | null = null;

function loadLeaflet(): Promise<any> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.resolve(null);
  }
  if (window.L) return Promise.resolve(window.L);
  if (leafletLoadPromise) return leafletLoadPromise;

  leafletLoadPromise = new Promise((resolve) => {
    try {
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.onerror = () => {};
        document.head.appendChild(link);
      }

      if (!document.getElementById("leaflet-js")) {
        const script = document.createElement("script");
        script.id = "leaflet-js";
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.onload = () => resolve(window.L || null);
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
      } else {
        resolve(window.L || null);
      }
    } catch {
      resolve(null);
    }
  });

  return leafletLoadPromise;
}

export const StationMap: React.FC<StationMapProps> = ({
  stations,
  selectedStationId,
  userCoords,
  onSelectStation,
  onOpenStationDetail,
  height = 380,
}) => {
  const reactId = useId().replace(/[:]/g, "");
  const containerId = `station-leaflet-${reactId}`;
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [leafletReady, setLeafletReady] = useState(false);

  const selectedStation = useMemo(
    () => stations.find((s) => s.id === selectedStationId) || stations[0] || null,
    [stations, selectedStationId]
  );

  useEffect(() => {
    if (Platform.OS !== "web" || stations.length === 0) return;
    let active = true;

    loadLeaflet().then((L) => {
      if (!active || !L) return;
      const el = document.getElementById(containerId);
      if (!el) return;

      try {
        if (!mapRef.current) {
          const centerLat = selectedStation?.latitude || 10.7758;
          const centerLng = selectedStation?.longitude || 106.701;
          const map = L.map(el, { zoomControl: true }).setView(
            [centerLat, centerLng],
            14
          );
          const primaryTiles = L.tileLayer(
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
            {
              attribution: "&copy; Esri &mdash; Source: Esri, HERE, Garmin, OpenStreetMap contributors",
              maxZoom: 19,
            }
          ).addTo(map);
          let switchedFallback = false;
          primaryTiles.on("tileerror", () => {
            if (switchedFallback) return;
            switchedFallback = true;
            L.tileLayer(
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
              {
                attribution: "&copy; Esri",
                maxZoom: 19,
              }
            ).addTo(map);
          });
          mapRef.current = map;
        }
        setLeafletReady(true);
      } catch {
        setLeafletReady(false);
      }
    });

    return () => {
      active = false;
    };
  }, [containerId, stations.length]);

  useEffect(() => {
    if (Platform.OS !== "web" || !leafletReady || !mapRef.current || !window.L) {
      return;
    }
    const L = window.L;
    const map = mapRef.current;

    try {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      stations.forEach((st) => {
        const isSelected = st.id === selectedStation?.id;
        const count = st._count?.bikes ?? 8;
        const iconHtml = `
          <div style="
            display:inline-flex;align-items:center;gap:5px;
            background:${isSelected ? "#00843D" : "#FFFFFF"};
            color:${isSelected ? "#FFFFFF" : "#181816"};
            border:1px solid ${isSelected ? "#00843D" : "#D6D3C9"};
            padding:5px 10px;border-radius:8px;
            font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;
            white-space:nowrap;box-shadow:0 2px 6px rgba(24,24,22,0.14);
            transform:translate(-50%,-100%);
          ">
            <span style="width:6px;height:6px;border-radius:3px;background:${isSelected ? "#FFFFFF" : "#00A550"};display:inline-block;"></span>
            <span>${st.name}</span>
            <span style="font-family:'JetBrains Mono',monospace;font-size:11px;opacity:0.85;">${count}</span>
          </div>
        `;
        const markerIcon = L.divIcon({
          html: iconHtml,
          className: "",
          iconSize: [0, 0],
        });
        const marker = L.marker([st.latitude, st.longitude], {
          icon: markerIcon,
        }).addTo(map);
        marker.on("click", () => {
          onSelectStation(st);
        });
        markersRef.current.push(marker);
      });

      if (userCoords) {
        const userMarker = L.circleMarker(
          [userCoords.latitude, userCoords.longitude],
          {
            radius: 7,
            color: "#FFFFFF",
            weight: 2,
            fillColor: "#2563EB",
            fillOpacity: 1,
          }
        )
          .bindTooltip("Vị trí của bạn")
          .addTo(map);
        markersRef.current.push(userMarker);
      }

      if (selectedStation) {
        map.panTo([selectedStation.latitude, selectedStation.longitude], {
          animate: true,
        });
      }
    } catch {
      // Keep UI safe if Leaflet encounters transient DOM state
    }
  }, [leafletReady, stations, selectedStation, userCoords, onSelectStation]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {}
        mapRef.current = null;
      }
    };
  }, []);

  const openDirections = (st: Station) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${st.latitude},${st.longitude}`;
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      Linking.openURL(url).catch(() => {});
    }
  };

  const distanceLabel =
    userCoords && selectedStation
      ? `Cách ~${calculateDistanceKm(
          userCoords.latitude,
          userCoords.longitude,
          selectedStation.latitude,
          selectedStation.longitude
        )} km`
      : null;

  return (
    <View style={styles.wrapper}>
      {/* MAP CANVAS OR INTERACTIVE GRID */}
      <View style={[styles.mapCanvas, { height }]}>
        {Platform.OS === "web" ? (
          <View style={{ flex: 1, width: "100%", height: "100%" }}>
            {/* @ts-ignore - web native div */}
            <div
              id={containerId}
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: "#EAE8E1",
              }}
            />
            {!leafletReady && (
              <View style={styles.fallbackOverlay}>
                <Ionicons name="map-outline" size={24} color={colors.textSubtle} />
                <Text style={styles.fallbackTitle}>Bản đồ trạm TP. Hồ Chí Minh</Text>
                <View style={styles.fallbackChipsRow}>
                  {stations.map((st) => {
                    const active = st.id === selectedStation?.id;
                    return (
                      <TouchableOpacity
                        key={st.id}
                        style={[styles.pinChip, active && styles.pinChipActive]}
                        onPress={() => onSelectStation(st)}
                      >
                        <View
                          style={[
                            styles.dot,
                            active && { backgroundColor: colors.white },
                          ]}
                        />
                        <Text
                          style={[
                            styles.pinChipText,
                            active && styles.pinChipTextActive,
                          ]}
                        >
                          {st.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.fallbackOverlay}>
            <Ionicons name="map-outline" size={26} color={colors.textSubtle} />
            <Text style={styles.fallbackTitle}>Chọn ghim trạm để xem chi tiết</Text>
            <View style={styles.fallbackChipsRow}>
              {stations.map((st) => {
                const active = st.id === selectedStation?.id;
                return (
                  <TouchableOpacity
                    key={st.id}
                    style={[styles.pinChip, active && styles.pinChipActive]}
                    onPress={() => onSelectStation(st)}
                  >
                    <View
                      style={[
                        styles.dot,
                        active && { backgroundColor: colors.white },
                      ]}
                    />
                    <Text
                      style={[
                        styles.pinChipText,
                        active && styles.pinChipTextActive,
                      ]}
                    >
                      {st.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>

      {/* QUICK STATION STRIP + SELECTED STATION DETAILS */}
      <View style={styles.selectedBar}>
        {selectedStation ? (
          <View style={styles.selectedInner}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <View style={styles.selectedTitleRow}>
                <View style={styles.dot} />
                <Text style={styles.selectedTitle}>{selectedStation.name}</Text>
                {distanceLabel && (
                  <Text style={styles.distanceTag}>{distanceLabel}</Text>
                )}
              </View>
              <Text style={styles.selectedAddress} numberOfLines={2}>
                {selectedStation.address}
              </Text>
              <Text style={styles.selectedMeta}>
                Tọa độ: {selectedStation.latitude.toFixed(4)},{" "}
                {selectedStation.longitude.toFixed(4)} ·{" "}
                {selectedStation._count?.bikes ?? 8} xe sẵn sàng
              </Text>
            </View>

            <View style={styles.selectedActions}>
              <Button
                title="Chỉ đường"
                variant="outline"
                size="sm"
                icon="navigate-outline"
                onPress={() => openDirections(selectedStation)}
              />
              <Button
                title="Xem xe tại trạm"
                variant="primary"
                size="sm"
                onPress={() => onOpenStationDetail(selectedStation)}
              />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: 20,
  },
  mapCanvas: {
    width: "100%",
    backgroundColor: colors.surfaceRaised,
    position: "relative",
  },
  fallbackOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F1F0EC",
    gap: 10,
  },
  fallbackTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  fallbackChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  pinChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.control,
  },
  pinChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pinChipText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.text,
  },
  pinChipTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primaryDot,
  },
  selectedBar: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: 14,
    backgroundColor: colors.cardBg,
  },
  selectedInner: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  selectedTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  selectedTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  distanceTag: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.primary,
    fontFamily: fonts.mono,
  },
  selectedAddress: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  selectedMeta: {
    fontSize: 11,
    color: colors.textSubtle,
    marginTop: 4,
    fontFamily: fonts.mono,
  },
  selectedActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
});
