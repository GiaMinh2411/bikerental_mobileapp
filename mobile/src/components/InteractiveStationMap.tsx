import React, { useMemo } from "react";
import { View, StyleSheet, Platform, Text } from "react-native";
import { Station } from "../types";
import { colors, radii } from "../theme/config";

interface Props {
  stations: Station[];
  selectedStationId?: number;
  onSelectStation?: (stationId: number) => void;
  userCoords?: { latitude: number; longitude: number } | null;
  height?: number;
}

export const InteractiveStationMap: React.FC<Props> = ({
  stations,
  selectedStationId,
  onSelectStation,
  userCoords,
  height = 360,
}) => {
  if (Platform.OS !== "web") {
    return (
      <View style={[styles.fallbackContainer, { height }]}>
        <Text style={styles.fallbackText}>Bản đồ 6 trạm trung tâm TP. Hồ Chí Minh</Text>
      </View>
    );
  }

  const mapHtml = useMemo(() => {
    const stationsJson = JSON.stringify(
      stations.map((s) => ({
        id: s.id,
        name: s.name,
        address: s.address,
        lat: s.latitude,
        lng: s.longitude,
        bikes: s._count?.bikes ?? (s.bikes?.length || 0),
        isSelected: s.id === selectedStationId,
      }))
    );

    const userLocationJson = JSON.stringify(userCoords || null);

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #F7F7F5; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .station-marker {
      background: #00843D;
      color: #FFFFFF;
      border: 2px solid #FFFFFF;
      box-shadow: 0 4px 10px rgba(0,0,0,0.22);
      border-radius: 50%;
      width: 32px !important;
      height: 32px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      transition: transform 0.15s ease, background-color 0.15s ease;
    }
    .station-marker.selected {
      background: #181816;
      border-color: #00843D;
      transform: scale(1.2);
    }
    .user-marker {
      background: #2563EB;
      width: 16px !important;
      height: 16px !important;
      border: 3px solid #FFFFFF;
      box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.3);
      border-radius: 50%;
    }
    .popup-title { font-size: 14px; font-weight: 700; color: #181816; margin-bottom: 2px; }
    .popup-addr { font-size: 11px; color: #73736B; margin-bottom: 6px; line-height: 1.3; }
    .popup-meta { display: inline-block; font-size: 11px; font-weight: 600; color: #00843D; background: #E6F4EA; padding: 2px 8px; border-radius: 4px; margin-bottom: 8px; }
    .popup-btn {
      display: block;
      width: 100%;
      box-sizing: border-box;
      text-align: center;
      background: #00843D;
      color: #FFFFFF;
      text-decoration: none;
      font-size: 12px;
      font-weight: 600;
      padding: 6px 10px;
      border-radius: 6px;
      cursor: pointer;
      border: none;
    }
    .leaflet-popup-content { margin: 12px 14px; min-width: 180px; }
    .leaflet-popup-content-wrapper { border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const stations = ${stationsJson};
    const userLocation = ${userLocationJson};

    const map = L.map('map', {
      zoomControl: true,
      attributionControl: false
    }).setView([10.776, 106.705], 14);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19
    }).addTo(map);

    const bounds = [];

    stations.forEach(s => {
      const el = document.createElement('div');
      el.className = 'station-marker' + (s.isSelected ? ' selected' : '');
      el.innerText = s.bikes;

      const icon = L.divIcon({
        html: el,
        className: '',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18]
      });

      const marker = L.marker([s.lat, s.lng], { icon }).addTo(map);
      bounds.push([s.lat, s.lng]);

      const popupHtml = \`
        <div class="popup-title">\${s.name}</div>
        <div class="popup-addr">\${s.address}</div>
        <div class="popup-meta">\${s.bikes} xe sẵn sàng tại trạm</div>
        <button class="popup-btn" onclick="window.parent.postMessage({ type: 'SELECT_STATION', id: \${s.id} }, '*')">Chọn trạm này</button>
      \`;

      marker.bindPopup(popupHtml);
      if (s.isSelected) {
        marker.openPopup();
      }
    });

    if (userLocation) {
      const userEl = document.createElement('div');
      userEl.className = 'user-marker';
      const userIcon = L.divIcon({
        html: userEl,
        className: '',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      L.marker([userLocation.latitude, userLocation.longitude], { icon: userIcon })
        .addTo(map)
        .bindPopup('<div style="font-size:12px; font-weight:600;">Vị trí hiện tại của bạn</div>');
      bounds.push([userLocation.latitude, userLocation.longitude]);
    }

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }
  </script>
</body>
</html>`;
  }, [stations, selectedStationId, userCoords]);

  React.useEffect(() => {
    if (Platform.OS !== "web") return;
    const handleMsg = (e: MessageEvent) => {
      if (e.data && e.data.type === "SELECT_STATION" && onSelectStation) {
        onSelectStation(Number(e.data.id));
      }
    };
    window.addEventListener("message", handleMsg);
    return () => window.removeEventListener("message", handleMsg);
  }, [onSelectStation]);

  return (
    <View style={[styles.container, { height }]}>
      <iframe
        srcDoc={mapHtml}
        style={
          {
            width: "100%",
            height: "100%",
            border: "none",
            borderRadius: radii.card,
          } as any
        }
        title="Bản đồ trạm xe đạp"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: radii.card,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
  fallbackContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
  fallbackText: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
