import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Animated,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchModels, fetchStations, fetchTypes, toggleFavorite } from "../slices/data";
import { Button, BikeCard, StationCard, Card } from "../components/ui";
import { colors } from "../theme/config";

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { models, stations, types, favorites } = useAppSelector(
    (state) => state.data
  );

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    dispatch(fetchTypes());
    dispatch(fetchModels());
    dispatch(fetchStations());

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [dispatch]);

  const numColumns = width >= 1000 ? 3 : width >= 640 ? 2 : 1;
  const cardWidth =
    numColumns === 1
      ? "100%"
      : numColumns === 2
        ? "48.5%"
        : "31.8%";

  const isFav = (id: number) => favorites.some((f) => f.id === id);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.scrollContainer,
        { alignItems: "center" },
      ]}
    >
      <Animated.View
        style={[
          styles.contentWrapper,
          { opacity: fadeAnim, width: "100%", maxWidth: 1120 },
        ]}
      >
        {/* HERO SECTION */}
        <View style={styles.heroCard}>
          <View style={styles.heroTag}>
            <Ionicons name="leaf" size={14} color={colors.primary} />
            <Text style={styles.heroTagText}>Di chuyển thông minh & thân thiện</Text>
          </View>

          <Text style={styles.heroHeading}>
            Một chiếc xe, vạn nẻo đường xanh
          </Text>

          <Text style={styles.heroSubtitle}>
            Hệ thống thuê xe đạp công cộng linh hoạt tại các trạm trung tâm. Đặt xe nhanh chóng, nhận xe dễ dàng và tận hưởng hành trình xanh mát.
          </Text>

          <View style={styles.heroActionRow}>
            <Button
              title="Tìm xe đạp"
              onPress={() => navigation.navigate("ModelsTab")}
              icon="search"
              size="lg"
              style={{ marginRight: 12, minWidth: 150 }}
            />
            <Button
              title="Nhờ AI chọn xe"
              onPress={() => navigation.navigate("Advice")}
              icon="sparkles"
              variant="secondary"
              size="lg"
              style={{ minWidth: 160 }}
            />
          </View>
        </View>

        {/* QUICK STATS */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Ionicons name="bicycle" size={24} color={colors.primary} />
            <Text style={styles.statNumber}>48+</Text>
            <Text style={styles.statLabel}>Xe sẵn sàng</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="location" size={24} color={colors.primary} />
            <Text style={styles.statNumber}>6</Text>
            <Text style={styles.statLabel}>Trạm phủ sóng</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
            <Text style={styles.statNumber}>100%</Text>
            <Text style={styles.statLabel}>Bảo dưỡng liên tục</Text>
          </Card>
        </View>

        {/* CATEGORIES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Loại xe đa dạng</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate("ModelsTab")}
          >
            <Text style={styles.seeAllText}>Xem tất cả ({models.length})</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {types.map((type) => (
            <TouchableOpacity
              key={type.id}
              accessibilityRole="button"
              style={styles.categoryChip}
              onPress={() =>
                navigation.navigate("ModelsTab", { selectedType: type.id })
              }
            >
              <Text style={styles.categoryChipText}>{type.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* FEATURED BIKES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mẫu xe nổi bật</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate("ModelsTab")}
          >
            <Text style={styles.seeAllText}>Khám phá</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.gridContainer}>
          {models.slice(0, 6).map((model) => (
            <View key={model.id} style={{ width: cardWidth }}>
              <BikeCard
                model={model}
                isFavorite={isFav(model.id)}
                onToggleFavorite={() =>
                  dispatch(
                    toggleFavorite({ model, isFavorite: isFav(model.id) })
                  )
                }
                onPress={() =>
                  navigation.navigate("ModelDetail", { id: model.id })
                }
              />
            </View>
          ))}
        </View>

        {/* POPULAR STATIONS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trạm xe thuận tiện</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate("StationsTab")}
          >
            <Text style={styles.seeAllText}>Xem bản đồ trạm</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.gridContainer}>
          {stations.slice(0, 4).map((station) => (
            <View key={station.id} style={{ width: numColumns > 1 ? "48.5%" : "100%" }}>
              <StationCard
                station={station}
                onPress={() =>
                  navigation.navigate("StationDetail", { id: station.id })
                }
              />
            </View>
          ))}
        </View>
      </Animated.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  contentWrapper: {
    width: "100%",
  },
  heroCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    marginBottom: 20,
  },
  heroTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 12,
  },
  heroTagText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 6,
  },
  heroHeading: {
    fontSize: 28,
    fontWeight: "900",
    color: colors.primary,
    lineHeight: 36,
  },
  heroSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 20,
  },
  heroActionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 14,
    marginBottom: 0,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSubtle,
    marginTop: 2,
    textAlign: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
  categoryScroll: {
    gap: 8,
    paddingBottom: 16,
  },
  categoryChip: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});

