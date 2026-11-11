import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchStations } from "../slices/data";
import { StationCard } from "../components/ui";
import { colors } from "../theme/config";

export const StationsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { stations, isLoadingStations } = useAppSelector(
    (state) => state.data
  );

  useEffect(() => {
    dispatch(fetchStations());
  }, [dispatch]);

  const numColumns = width >= 768 ? 2 : 1;
  const cardWidth = numColumns === 2 ? "48.5%" : "100%";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { alignItems: "center" },
      ]}
    >
      <View style={{ width: "100%", maxWidth: 1000 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Hệ thống trạm xe đạp</Text>
          <Text style={styles.subtitle}>
            Các điểm đỗ xe tiện lợi phân bổ khắp các trục đường chính và công viên
          </Text>
        </View>

        {isLoadingStations ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 40 }}
          />
        ) : (
          <View style={styles.grid}>
            {stations.map((station) => (
              <View key={station.id} style={{ width: cardWidth }}>
                <StationCard
                  station={station}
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
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});

