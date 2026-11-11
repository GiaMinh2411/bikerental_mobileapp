import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Animated,
  TouchableOpacity,
  ImageBackground,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchModels, fetchStations, fetchTypes, toggleFavorite } from "../slices/data";
import { Button, BikeCard, StationCard, Card } from "../components/ui";
import { colors } from "../theme/config";

const HERO_BG =
  "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=1600&q=80";

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { models, stations, types, favorites } = useAppSelector(
    (state) => state.data
  );

  const [activeRentalTab, setActiveRentalTab] = useState<"self" | "electric" | "ai">(
    "self"
  );
  const [selectedStationName, setSelectedStationName] = useState(
    "TP. Hồ Chí Minh (6 trạm)"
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
    numColumns === 1 ? "100%" : numColumns === 2 ? "48.5%" : "31.8%";

  const isFav = (id: number) => favorites.some((f) => f.id === id);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      contentContainerStyle={[styles.scrollContainer, { alignItems: "center" }]}
    >
      <Animated.View
        style={[
          styles.contentWrapper,
          { opacity: fadeAnim, width: "100%", maxWidth: 1160 },
        ]}
      >
        {/* MIOTO-STYLE HERO BANNER */}
        <View style={styles.heroOuter}>
          <ImageBackground
            source={{ uri: HERO_BG }}
            style={styles.heroBg}
            imageStyle={styles.heroBgImage}
          >
            <View style={styles.heroOverlay}>
              <View style={styles.heroTextContainer}>
                <Text style={styles.heroMainTitle}>
                  Bike Rental - Cùng Bạn Trên Mọi Hành Trình
                </Text>
                <Text style={styles.heroSubtitle}>
                  Một chiếc xe, vạn nẻo đường xanh. Trải nghiệm sự khác biệt từ
                  hơn 48 xe đạp đời mới khắp TP. Hồ Chí Minh
                </Text>
              </View>

              {/* SEARCH BOX TABS (MIOTO TABS ON TOP OF SEARCH BOX) */}
              <View style={styles.searchTabsRow}>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={[
                    styles.searchTab,
                    activeRentalTab === "self" && styles.searchTabActive,
                  ]}
                  onPress={() => setActiveRentalTab("self")}
                >
                  <Ionicons
                    name="bicycle"
                    size={16}
                    color={
                      activeRentalTab === "self" ? colors.white : colors.text
                    }
                  />
                  <Text
                    style={[
                      styles.searchTabText,
                      activeRentalTab === "self" && styles.searchTabTextActive,
                    ]}
                  >
                    Xe tự đạp
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  accessibilityRole="button"
                  style={[
                    styles.searchTab,
                    activeRentalTab === "electric" && styles.searchTabActive,
                  ]}
                  onPress={() => {
                    setActiveRentalTab("electric");
                    navigation.navigate("ModelsTab", { selectedType: 6 });
                  }}
                >
                  <Ionicons
                    name="flash"
                    size={15}
                    color={
                      activeRentalTab === "electric"
                        ? colors.white
                        : colors.text
                    }
                  />
                  <Text
                    style={[
                      styles.searchTabText,
                      activeRentalTab === "electric" &&
                        styles.searchTabTextActive,
                    ]}
                  >
                    Xe trợ lực điện
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  accessibilityRole="button"
                  style={[
                    styles.searchTab,
                    activeRentalTab === "ai" && styles.searchTabActive,
                  ]}
                  onPress={() => {
                    setActiveRentalTab("ai");
                    navigation.navigate("Advice");
                  }}
                >
                  <Ionicons
                    name="sparkles"
                    size={15}
                    color={
                      activeRentalTab === "ai" ? colors.white : colors.text
                    }
                  />
                  <Text
                    style={[
                      styles.searchTabText,
                      activeRentalTab === "ai" && styles.searchTabTextActive,
                    ]}
                  >
                    Tư vấn AI
                  </Text>
                </TouchableOpacity>
              </View>

              {/* MIOTO-STYLE MAIN SEARCH BOX */}
              <View style={styles.searchCard}>
                <View style={styles.searchInputsGrid}>
                  {/* FIELD 1: LOCATION */}
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.searchField}
                    onPress={() => navigation.navigate("StationsTab")}
                  >
                    <View style={styles.fieldIcon}>
                      <Ionicons
                        name="location"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Địa điểm nhận xe</Text>
                      <Text style={styles.fieldValue} numberOfLines={1}>
                        {selectedStationName}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={colors.textSubtle}
                    />
                  </TouchableOpacity>

                  <View style={styles.fieldDivider} />

                  {/* FIELD 2: TIME */}
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.searchField}
                    onPress={() => navigation.navigate("ModelsTab")}
                  >
                    <View style={styles.fieldIcon}>
                      <Ionicons
                        name="calendar"
                        size={19}
                        color={colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Thời gian thuê</Text>
                      <Text style={styles.fieldValue} numberOfLines={1}>
                        Hôm nay: 08:00 - 18:00 (Thuê theo giờ)
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={colors.textSubtle}
                    />
                  </TouchableOpacity>

                  {/* SUBMIT BUTTON: TÌM XE ĐẠP */}
                  <View style={styles.searchButtonWrapper}>
                    <Button
                      title="Tìm xe đạp"
                      icon="search"
                      size="lg"
                      onPress={() => navigation.navigate("ModelsTab")}
                      style={styles.searchSubmitBtn}
                    />
                  </View>
                </View>
              </View>
            </View>
          </ImageBackground>
        </View>

        {/* AI BANNER SHORTCUT (MIOTO-STYLE PROMO BAR) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate("Advice")}
          style={styles.aiPromoBanner}
        >
          <View style={styles.aiPromoLeft}>
            <View style={styles.aiPromoIcon}>
              <Ionicons name="sparkles" size={20} color={colors.white} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.aiPromoTitle}>
                Trợ lý AI tư vấn chọn xe thông minh
              </Text>
              <Text style={styles.aiPromoDesc}>
                Nhập lộ trình & ngân sách, AI sẽ gợi ý chiếc xe hoàn hảo nhất cho bạn!
              </Text>
            </View>
          </View>
          <Button
            title="Nhờ AI chọn xe"
            size="sm"
            variant="secondary"
            onPress={() => navigation.navigate("Advice")}
            style={{ marginLeft: 8 }}
          />
        </TouchableOpacity>

        {/* MIOTO PROMO CARDS (ƯU ĐÃI HIỆN CÓ) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Chương trình ưu đãi</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate("ModelsTab")}
          >
            <Text style={styles.seeAllText}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.promoScroll}
        >
          <View
            style={[
              styles.promoCard,
              { backgroundColor: "#E8F5EE", borderColor: "#C8E6D9" },
            ]}
          >
            <Ionicons name="gift" size={24} color={colors.primary} />
            <Text style={styles.promoCardBadge}>THÀNH VIÊN MỚI</Text>
            <Text style={styles.promoCardTitle}>Giảm 20% Chuyến Đầu</Text>
            <Text style={styles.promoCardDesc}>
              Nhập mã XANH20 khi đặt xe mô phỏng
            </Text>
          </View>

          <View
            style={[
              styles.promoCard,
              { backgroundColor: "#FEF3EB", borderColor: "#FAD8C3" },
            ]}
          >
            <Ionicons name="flame" size={24} color="#C26D00" />
            <Text
              style={[
                styles.promoCardBadge,
                { backgroundColor: "#FDE0CC", color: "#C26D00" },
              ]}
            >
              CUỐI TUẦN
            </Text>
            <Text style={styles.promoCardTitle}>Thuê 3 Giờ Tặng 1 Giờ</Text>
            <Text style={styles.promoCardDesc}>Áp dụng cho mọi trạm tại Q.1</Text>
          </View>

          <View
            style={[
              styles.promoCard,
              { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
            ]}
          >
            <Ionicons name="school" size={24} color="#1D4ED8" />
            <Text
              style={[
                styles.promoCardBadge,
                { backgroundColor: "#DBEAFE", color: "#1D4ED8" },
              ]}
            >
              HỌC SINH · SINH VIÊN
            </Text>
            <Text style={styles.promoCardTitle}>Ưu Đãi Xe Phố & Xe Gấp</Text>
            <Text style={styles.promoCardDesc}>
              Đồng giá từ 15.000 đ/giờ trải nghiệm
            </Text>
          </View>
        </ScrollView>

        {/* QUICK STATS */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Ionicons name="bicycle" size={22} color={colors.primary} />
            <Text style={styles.statNumber}>48+ Xe</Text>
            <Text style={styles.statLabel}>Sẵn sàng tại trạm</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="location" size={22} color={colors.primary} />
            <Text style={styles.statNumber}>6 Trạm</Text>
            <Text style={styles.statLabel}>Trung tâm TP.HCM</Text>
          </Card>
          <Card style={styles.statCard}>
            <Ionicons name="shield-checkmark" size={22} color={colors.primary} />
            <Text style={styles.statNumber}>100%</Text>
            <Text style={styles.statLabel}>Bảo dưỡng định kỳ</Text>
          </Card>
        </View>

        {/* CATEGORIES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Dòng xe cho thuê</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate("ModelsTab")}
          >
            <Text style={styles.seeAllText}>Tất cả ({types.length} loại)</Text>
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

        {/* FEATURED BIKES (MIOTO CATALOG GRID) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mẫu xe đạp nổi bật</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate("ModelsTab")}
          >
            <Text style={styles.seeAllText}>Xem tất cả ({models.length} xe)</Text>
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
          <Text style={styles.sectionTitle}>Địa điểm trạm thuận tiện</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate("StationsTab")}
          >
            <Text style={styles.seeAllText}>Xem bản đồ trạm</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.gridContainer}>
          {stations.slice(0, 4).map((station) => (
            <View
              key={station.id}
              style={{ width: numColumns > 1 ? "48.5%" : "100%" }}
            >
              <StationCard
                station={station}
                onPress={() =>
                  navigation.navigate("StationDetail", { id: station.id })
                }
              />
            </View>
          ))}
        </View>

        {/* WHY CHOOSE BIKE RENTAL (MIOTO VALUE PROPOSITIONS) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ưu điểm của Bike Rental</Text>
        </View>

        <View style={styles.valuePropsGrid}>
          <Card style={styles.valuePropCard}>
            <View style={styles.valuePropIcon}>
              <Ionicons name="bicycle" size={24} color={colors.primary} />
            </View>
            <Text style={styles.valuePropTitle}>Đa dạng dòng xe</Text>
            <Text style={styles.valuePropDesc}>
              Từ xe dạo phố, xe thể thao đường trường đến xe điện trợ lực đời mới.
            </Text>
          </Card>

          <Card style={styles.valuePropCard}>
            <View style={styles.valuePropIcon}>
              <Ionicons name="flash" size={24} color={colors.primary} />
            </View>
            <Text style={styles.valuePropTitle}>Nhận xe nhanh chóng</Text>
            <Text style={styles.valuePropDesc}>
              Đặt xe online và nhận xe tại trạm trong vòng 1 phút qua mã định danh.
            </Text>
          </Card>

          <Card style={styles.valuePropCard}>
            <View style={styles.valuePropIcon}>
              <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
            </View>
            <Text style={styles.valuePropTitle}>An tâm di chuyển</Text>
            <Text style={styles.valuePropDesc}>
              100% xe được kiểm tra phanh, lốp và bảo dưỡng kỹ thuật liên tục.
            </Text>
          </Card>

          <Card style={styles.valuePropCard}>
            <View style={styles.valuePropIcon}>
              <Ionicons name="pricetags" size={24} color={colors.primary} />
            </View>
            <Text style={styles.valuePropTitle}>Chi phí minh bạch</Text>
            <Text style={styles.valuePropDesc}>
              Đơn giá chốt cố định khi đặt xe, không phát sinh chi phí ẩn ngoài giờ.
            </Text>
          </Card>
        </View>
      </Animated.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: 40,
  },
  contentWrapper: {
    width: "100%",
  },
  heroOuter: {
    width: "100%",
    marginBottom: 20,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  heroBg: {
    width: "100%",
    minHeight: 380,
  },
  heroBgImage: {
    opacity: 0.82,
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: "rgba(12, 38, 29, 0.45)",
    paddingHorizontal: 20,
    paddingTop: 44,
    paddingBottom: 32,
    alignItems: "center",
  },
  heroTextContainer: {
    alignItems: "center",
    marginBottom: 28,
    maxWidth: 780,
  },
  heroMainTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: colors.white,
    textAlign: "center",
    lineHeight: 40,
    textShadowColor: "rgba(0,0,0,0.4)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroSubtitle: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.95)",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 10,
    maxWidth: 680,
  },
  searchTabsRow: {
    flexDirection: "row",
    alignSelf: "center",
    marginBottom: -1,
    zIndex: 10,
    gap: 4,
  },
  searchTab: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    gap: 6,
  },
  searchTabActive: {
    backgroundColor: colors.primary,
  },
  searchTabText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
  },
  searchTabTextActive: {
    color: colors.white,
  },
  searchCard: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 18,
    width: "100%",
    maxWidth: 960,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
  },
  searchInputsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
  },
  searchField: {
    flex: 1,
    minWidth: 200,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  fieldIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  fieldLabel: {
    fontSize: 11,
    color: colors.textSubtle,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  fieldValue: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginTop: 2,
  },
  fieldDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.borderLight,
  },
  searchButtonWrapper: {
    minWidth: 150,
  },
  searchSubmitBtn: {
    borderRadius: 12,
    height: 48,
  },
  aiPromoBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  aiPromoLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  aiPromoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  aiPromoTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  aiPromoDesc: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.text,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
  promoScroll: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 20,
  },
  promoCard: {
    width: 260,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  promoCardBadge: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.primary,
    backgroundColor: colors.white,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 6,
  },
  promoCardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  promoCardDesc: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 14,
    marginBottom: 0,
    borderRadius: 18,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  statNumber: {
    fontSize: 16,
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
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 16,
  },
  categoryChip: {
    backgroundColor: colors.white,
    borderColor: "#E2E8F0",
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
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
    paddingHorizontal: 16,
  },
  valuePropsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  valuePropCard: {
    width: "48.5%",
    padding: 18,
    marginBottom: 12,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  valuePropIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  valuePropTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  valuePropDesc: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
    marginTop: 4,
  },
});
