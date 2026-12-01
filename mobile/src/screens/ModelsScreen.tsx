import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Platform,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchModels, fetchStations, fetchTypes, toggleFavorite } from "../slices/data";
import { Input, BikeCard, BikeCardSkeleton, EmptyState, Button } from "../components/ui";
import { colors, fonts, radii } from "../theme/config";
import { formatVND } from "../utils/format";

export const ModelsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { models, types, stations, favorites, isLoadingModels, searchContext } =
    useAppSelector((state) => state.data);

  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [isCompareModalVisible, setIsCompareModalVisible] = useState(false);

  const toggleCompare = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const comparedModels = useMemo(
    () =>
      compareIds
        .map((id) => models.find((m) => m.id === id))
        .filter((m): m is NonNullable<typeof m> => Boolean(m)),
    [compareIds, models]
  );

  const parseParamId = (val: unknown): number | undefined => {
    if (val === undefined || val === null || val === "") return undefined;
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const initialTypeParam = parseParamId(route.params?.selectedType);
  const initialStationParam = parseParamId(route.params?.selectedStation);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "self" | "electric">(
    route.params?.category === "electric" || route.params?.category === "self" || route.params?.category === "all"
      ? route.params.category
      : initialTypeParam === 6
        ? "electric"
        : initialTypeParam
          ? "self"
          : "all"
  );
  const [selectedType, setSelectedType] = useState<number | undefined>(
    initialTypeParam
  );
  const [selectedStation, setSelectedStation] = useState<number | undefined>(
    initialStationParam
  );
  const [priceRange, setPriceRange] = useState<"all" | "under25" | "25to40" | "above40">(
    "all"
  );
  const [hasBasketOnly, setHasBasketOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc" | "name">(
    "price_asc"
  );
  const [isStationModalVisible, setIsStationModalVisible] = useState(false);

  useEffect(() => {
    if (types.length === 0) dispatch(fetchTypes());
    if (stations.length === 0) dispatch(fetchStations());
  }, [dispatch, types.length, stations.length]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (route.params) {
      const nextType = parseParamId(route.params.selectedType);
      const nextStation = parseParamId(route.params.selectedStation);
      if (route.params.category !== undefined) {
        setSelectedCategory(route.params.category);
      } else if (nextType === 6) {
        setSelectedCategory("electric");
      } else if (nextType !== undefined) {
        setSelectedCategory("self");
      } else {
        setSelectedCategory("all");
      }

      setSelectedType(nextType);
      setSelectedStation(nextStation);
    }
  }, [route.params]);

  useEffect(() => {
    dispatch(
      fetchModels({
        q: debouncedQuery ? debouncedQuery : undefined,
        category: selectedCategory,
        type: selectedType,
        station: selectedStation,
        sort: sortBy,
      })
    );
  }, [dispatch, debouncedQuery, selectedCategory, selectedType, selectedStation, sortBy]);

  const displayedTypes = types.filter((t) => {
    if (selectedCategory === "electric") return t.id === 6;
    if (selectedCategory === "self") return t.id !== 6;
    return true;
  });

  const currentStationObj = stations.find((s) => s.id === selectedStation);
  const stationDisplayName = currentStationObj
    ? currentStationObj.name
    : "TP. Hồ Chí Minh (Tất cả trạm)";

  const toggleNextStation = () => {
    if (stations.length === 0) return;
    if (!selectedStation) {
      setSelectedStation(stations[0].id);
    } else {
      const idx = stations.findIndex((s) => s.id === selectedStation);
      if (idx === -1 || idx === stations.length - 1) {
        setSelectedStation(undefined);
      } else {
        setSelectedStation(stations[idx + 1].id);
      }
    }
  };

  // Client-side additional filtering (Price range & basket)
  const filteredModels = useMemo(() => {
    return models.filter((m) => {
      const minPrice =
        m.matched_rate !== undefined
          ? m.matched_rate
          : m.bikes && m.bikes.length > 0
            ? Math.min(...m.bikes.map((b) => b.price_per_hour))
            : 20000;

      if (priceRange === "under25" && minPrice > 25000) return false;
      if (priceRange === "25to40" && (minPrice <= 25000 || minPrice > 40000)) return false;
      if (priceRange === "above40" && minPrice <= 40000) return false;

      if (hasBasketOnly) {
        const hasBasket =
          m.type_id === 1 ||
          m.type_id === 7 ||
          m.type_id === 8 ||
          /giỏ|baga/i.test(m.specifications || "");
        if (!hasBasket) return false;
      }

      return true;
    });
  }, [models, priceRange, hasBasketOnly]);

  const isTabletOrDesktop = width >= 768;
  const isDesktop = width >= 1000;
  const numColumns = width >= 1000 ? 3 : width >= 640 ? 2 : 1;
  const cardWidth: any =
    Platform.OS === "web"
      ? numColumns === 1
        ? "100%"
        : numColumns === 2
          ? "calc((100% - 16px) / 2)"
          : "calc((100% - 32px) / 3)"
      : numColumns === 1
        ? "100%"
        : numColumns === 2
          ? "48.5%"
          : "32%";

  const isFav = (id: number) => favorites.some((f) => f.id === id);

  const resetAllFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setSelectedType(undefined);
    setSelectedStation(undefined);
    setPriceRange("all");
    setHasBasketOnly(false);
    setSortBy("price_asc");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* 1. TOP MIOTO-STYLE HEADER BAR */}
      <View style={styles.topHeaderBar}>
        <View style={styles.topHeaderInner}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </TouchableOpacity>

          {/* LOCATION CHIP */}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Đổi trạm nhận xe"
            onPress={() => setIsStationModalVisible(true)}
            style={styles.locationPill}
          >
            <Ionicons name="location" size={15} color={colors.primary} />
            <Text style={styles.locationPillText} numberOfLines={1}>
              {stationDisplayName}
            </Text>
            <Ionicons name="chevron-down" size={14} color={colors.primary} style={{ marginLeft: 4 }} />
          </TouchableOpacity>

          {/* TIME CHIP */}
          <View style={styles.timePill}>
            <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
            <Text style={styles.timePillText} numberOfLines={1}>
              {route.params?.rentalTimeDisplay ||
                searchContext.timeLabel ||
                "Hôm nay: 08:00 - 18:00"}
            </Text>
          </View>
        </View>
      </View>

      {/* 2. HORIZONTAL FILTER PILLS ROW */}
      <View style={styles.filterPillsContainer}>
        <View style={{ maxWidth: 1120, width: "100%", alignSelf: "center" }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterPillsScroll}
          >
            {/* RESET BUTTON */}
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Đặt lại bộ lọc"
              style={styles.resetFilterBtn}
              onPress={resetAllFilters}
            >
              <Ionicons name="refresh" size={14} color={colors.textMuted} />
            </TouchableOpacity>

          {/* CATEGORY SWITCHER (TẤT CẢ / TỰ ĐẠP / TRỢ LỰC ĐIỆN) */}
          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.filterPill,
              selectedCategory === "all" && styles.filterPillActive,
            ]}
            onPress={() => {
              setSelectedCategory("all");
              setSelectedType(undefined);
            }}
          >
            <Ionicons
              name="apps"
              size={13}
              color={selectedCategory === "all" ? colors.white : colors.textMuted}
            />
            <Text
              style={[
                styles.filterPillText,
                selectedCategory === "all" && styles.filterPillTextActive,
              ]}
            >
              Tất cả xe
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.filterPill,
              selectedCategory === "self" && styles.filterPillActive,
            ]}
            onPress={() => {
              setSelectedCategory("self");
              if (selectedType === 6) setSelectedType(undefined);
            }}
          >
            <Ionicons
              name="bicycle"
              size={14}
              color={selectedCategory === "self" ? colors.white : colors.textMuted}
            />
            <Text
              style={[
                styles.filterPillText,
                selectedCategory === "self" && styles.filterPillTextActive,
              ]}
            >
              Xe tự đạp (84 chiếc)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.filterPill,
              selectedCategory === "electric" && styles.filterPillActive,
            ]}
            onPress={() => {
              setSelectedCategory("electric");
              setSelectedType(6);
            }}
          >
            <Ionicons
              name="flash"
              size={13}
              color={selectedCategory === "electric" ? colors.white : colors.textMuted}
            />
            <Text
              style={[
                styles.filterPillText,
                selectedCategory === "electric" && styles.filterPillTextActive,
              ]}
            >
              Xe trợ lực điện (18 chiếc)
            </Text>
          </TouchableOpacity>

          {/* PRICE RANGE TOGGLE */}
          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.filterPill,
              priceRange !== "all" && styles.filterPillActive,
            ]}
            onPress={() => {
              if (priceRange === "all") setPriceRange("under25");
              else if (priceRange === "under25") setPriceRange("25to40");
              else if (priceRange === "25to40") setPriceRange("above40");
              else setPriceRange("all");
            }}
          >
            <Ionicons
              name="pricetag-outline"
              size={13}
              color={priceRange !== "all" ? colors.white : colors.textMuted}
            />
            <Text
              style={[
                styles.filterPillText,
                priceRange !== "all" && styles.filterPillTextActive,
              ]}
            >
              {priceRange === "all"
                ? "Mọi mức giá"
                : priceRange === "under25"
                  ? "Dưới 25k/h"
                  : priceRange === "25to40"
                    ? "25k - 40k/h"
                    : "Trên 40k/h"}
            </Text>
          </TouchableOpacity>

          {/* BASKET TOGGLE */}
          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.filterPill,
              hasBasketOnly && styles.filterPillActive,
            ]}
            onPress={() => setHasBasketOnly((prev) => !prev)}
          >
            <Ionicons
              name="basket-outline"
              size={13}
              color={hasBasketOnly ? colors.white : colors.textMuted}
            />
            <Text
              style={[
                styles.filterPillText,
                hasBasketOnly && styles.filterPillTextActive,
              ]}
            >
              Có giỏ xe
            </Text>
          </TouchableOpacity>

          {/* MIỄN CỌC BADGE */}
          <View style={styles.verifiedFilterPill}>
            <Ionicons name="shield-checkmark-outline" size={13} color={colors.primary} />
            <Text style={styles.verifiedFilterPillText}>Miễn cọc tiền mặt</Text>
          </View>
          </ScrollView>
        </View>
      </View>

      {/* 3. SEARCH INPUT & SUB-TYPE CHIPS ROW */}
      <View style={styles.searchRowWrapper}>
        <View style={{ maxWidth: 1120, width: "100%", alignSelf: "center" }}>
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm theo tên xe, thương hiệu (Giant, Trek, Thống Nhất...)"
            style={{ marginBottom: 8 }}
          />

          {/* SUB-TYPES HORIZONTAL CHIPS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.typeChipRow}
          >
            <TouchableOpacity
              accessibilityRole="button"
              style={[
                styles.subTypeChip,
                selectedType === undefined && styles.subTypeChipActive,
              ]}
              onPress={() => setSelectedType(undefined)}
            >
              <Text
                style={[
                  styles.subTypeChipText,
                  selectedType === undefined && styles.subTypeChipTextActive,
                ]}
              >
                Tất cả loại
              </Text>
            </TouchableOpacity>

            {displayedTypes.map((t) => (
              <TouchableOpacity
                key={t.id}
                accessibilityRole="button"
                style={[
                  styles.subTypeChip,
                  selectedType === t.id && styles.subTypeChipActive,
                ]}
                onPress={() =>
                  setSelectedType(selectedType === t.id ? undefined : t.id)
                }
              >
                <Text
                  style={[
                    styles.subTypeChipText,
                    selectedType === t.id && styles.subTypeChipTextActive,
                  ]}
                >
                  {t.name === "Xe điện" ? "Xe trợ lực điện" : t.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* RESULTS COUNTER & SORT CONTROLS */}
          <View style={styles.resultsHeaderRow}>
            <Text style={styles.resultsCountText}>
              Tìm thấy <Text style={{ color: colors.primary, fontWeight: "600" }}>{filteredModels.length}</Text> mẫu xe đạp sẵn sàng
            </Text>

            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              {isTabletOrDesktop && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Xem bản đồ trạm xe"
                  onPress={() => navigation.navigate("StationsTab")}
                  style={styles.sortPillBtn}
                >
                  <Ionicons name="map-outline" size={13} color={colors.primary} />
                  <Text style={styles.sortPillBtnText}>Bản đồ 6 trạm</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Sắp xếp danh sách"
                onPress={() => {
                  if (sortBy === "price_asc") setSortBy("price_desc");
                  else if (sortBy === "price_desc") setSortBy("name");
                  else setSortBy("price_asc");
                }}
                style={styles.sortPillBtn}
              >
                <Ionicons name="swap-vertical" size={13} color={colors.primary} />
                <Text style={styles.sortPillBtnText}>
                  {sortBy === "price_asc"
                    ? "Giá: Thấp đến cao"
                    : sortBy === "price_desc"
                      ? "Giá: Cao đến thấp"
                      : "Tên: A-Z"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* 4. BIKE LIST GRID */}
      <ScrollView
        contentContainerStyle={[
          styles.listContainer,
          { alignItems: "center" },
        ]}
      >
        <View style={{ width: "100%", maxWidth: 1120 }}>
          {isLoadingModels ? (
            <View style={styles.gridContainer}>
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <View
                  key={`sk-${idx}`}
                  style={{
                    width: cardWidth,
                    display: "flex",
                    flexGrow: 0,
                    flexShrink: 0,
                  }}
                >
                  <BikeCardSkeleton />
                </View>
              ))}
            </View>
          ) : filteredModels.length === 0 ? (
            <EmptyState
              title="Không tìm thấy xe phù hợp"
              description="Hãy thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc mức giá / dòng xe khác."
              actionText="Xóa bộ lọc"
              onAction={resetAllFilters}
            />
          ) : (
            <View style={styles.gridContainer}>
              {filteredModels.map((model) => (
                <View
                  key={model.id}
                  style={{
                    width: cardWidth,
                    display: "flex",
                    flexGrow: 0,
                    flexShrink: 0,
                  }}
                >
                  <BikeCard
                    model={model}
                    isFavorite={isFav(model.id)}
                    isComparing={compareIds.includes(model.id)}
                    onToggleCompare={() => toggleCompare(model.id)}
                    onToggleFavorite={() =>
                      dispatch(
                        toggleFavorite({
                          model,
                          isFavorite: isFav(model.id),
                        })
                      )
                    }
                    onPress={() =>
                      navigation.navigate("ModelDetail", {
                        id: model.id,
                        selectedStation,
                        rentalTimeDisplay:
                          route.params?.rentalTimeDisplay ||
                          searchContext.timeLabel,
                      })
                    }
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 5. FLOATING MAP BUTTON OR COMPARISON BAR */}
      {comparedModels.length > 0 ? (
        <View style={styles.compareBarWrapper}>
          <View style={styles.compareBar}>
            <View style={{ flex: 1 }}>
              <Text style={styles.compareBarTitle}>
                Đã chọn {comparedModels.length}/3 mẫu xe để so sánh
              </Text>
              <Text style={styles.compareBarSub} numberOfLines={1}>
                {comparedModels.map((m) => m.name).join(" · ")}
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button
                title="Bỏ chọn"
                variant="ghost"
                size="sm"
                onPress={() => setCompareIds([])}
              />
              <Button
                title="So sánh"
                variant="primary"
                size="sm"
                onPress={() => setIsCompareModalVisible(true)}
              />
            </View>
          </View>
        </View>
      ) : (
        !isTabletOrDesktop && (
          <View style={styles.floatingMapWrapper}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Xem bản đồ trạm xe"
              style={styles.floatingMapBtn}
              onPress={() => navigation.navigate("StationsTab")}
            >
              <Ionicons name="map" size={15} color={colors.white} />
              <Text style={styles.floatingMapBtnText}>Bản đồ 6 trạm</Text>
            </TouchableOpacity>
          </View>
        )
      )}

      {/* 5B. MODAL SO SÁNH XE */}
      <Modal
        visible={isCompareModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCompareModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { maxWidth: 860, maxHeight: "88%" }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                So sánh chi tiết ({comparedModels.length} mẫu xe)
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setIsCompareModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.compareTable}>
                {comparedModels.map((m) => {
                  const rate =
                    m.matched_rate !== undefined
                      ? m.matched_rate
                      : m.bikes && m.bikes.length > 0
                        ? Math.min(...m.bikes.map((b) => b.price_per_hour))
                        : 20000;
                  let specs: Record<string, string> = {};
                  try {
                    specs = JSON.parse(m.specifications);
                  } catch {
                    specs = {};
                  }
                  return (
                    <View key={m.id} style={styles.compareCol}>
                      <Text style={styles.compareModelBrand}>{m.brand}</Text>
                      <Text style={styles.compareModelName} numberOfLines={2}>
                        {m.name}
                      </Text>

                      <View style={styles.compareRow}>
                        <Text style={styles.compareRowLabel}>Giá theo giờ</Text>
                        <Text style={styles.compareRowPrice}>
                          {formatVND(rate)}/h
                        </Text>
                      </View>
                      <View style={styles.compareRow}>
                        <Text style={styles.compareRowLabel}>Gói 4 giờ (-15%)</Text>
                        <Text style={styles.compareRowValue}>
                          {formatVND(Math.round(rate * 4 * 0.85))}
                        </Text>
                      </View>
                      <View style={styles.compareRow}>
                        <Text style={styles.compareRowLabel}>Dòng xe</Text>
                        <Text style={styles.compareRowValue}>
                          {m.type?.name || "Xe đạp"}
                        </Text>
                      </View>
                      <View style={styles.compareRow}>
                        <Text style={styles.compareRowLabel}>Xe sẵn sàng</Text>
                        <Text style={styles.compareRowValue}>
                          {m.bikes?.filter((b) => b.status === "ACTIVE").length || 0} xe
                        </Text>
                      </View>

                      {Object.entries(specs)
                        .slice(0, 4)
                        .map(([k, v]) => (
                          <View key={k} style={styles.compareRow}>
                            <Text style={styles.compareRowLabel}>{k}</Text>
                            <Text style={styles.compareRowValue} numberOfLines={2}>
                              {String(v)}
                            </Text>
                          </View>
                        ))}

                      <Button
                        title="Chọn mẫu này"
                        size="sm"
                        style={{ marginTop: 12 }}
                        onPress={() => {
                          setIsCompareModalVisible(false);
                          navigation.navigate("ModelDetail", {
                            id: m.id,
                            selectedStation,
                          });
                        }}
                      />
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 6. MODAL CHỌN TRẠM NHẬN XE */}
      <Modal
        visible={isStationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsStationModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsStationModalVisible(false)}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="location" size={20} color={colors.primary} />
                <Text style={styles.modalTitle}>Chọn điểm trạm nhận xe</Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsStationModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }}>
              {/* OPTION: TẤT CẢ CÁC TRẠM */}
              <TouchableOpacity
                style={[
                  styles.stationOption,
                  selectedStation === undefined && styles.stationOptionActive,
                ]}
                onPress={() => {
                  setSelectedStation(undefined);
                  setIsStationModalVisible(false);
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.stationOptionName,
                      selectedStation === undefined && styles.stationOptionNameActive,
                    ]}
                  >
                    TP. Hồ Chí Minh (Tất cả trạm)
                  </Text>
                  <Text style={styles.stationOptionAddress}>
                    Xem toàn bộ 24 mẫu xe sẵn sàng khắp 6 trạm
                  </Text>
                </View>
                {selectedStation === undefined && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>

              {/* INDIVIDUAL STATIONS */}
              {stations.map((st) => (
                <TouchableOpacity
                  key={st.id}
                  style={[
                    styles.stationOption,
                    selectedStation === st.id && styles.stationOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedStation(st.id);
                    setIsStationModalVisible(false);
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.stationOptionName,
                        selectedStation === st.id && styles.stationOptionNameActive,
                      ]}
                    >
                      {st.name}
                    </Text>
                    <Text style={styles.stationOptionAddress}>{st.address}</Text>
                  </View>
                  {selectedStation === st.id && (
                    <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  topHeaderBar: {
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  topHeaderInner: {
    maxWidth: 1120,
    width: "100%",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: "rgba(0, 132, 61, 0.2)",
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    maxWidth: 260,
    flexShrink: 1,
  },
  locationPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
    marginLeft: 6,
    flexShrink: 1,
  },
  timePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    maxWidth: "100%",
    flexShrink: 1,
  },
  timePillText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textMuted,
    marginLeft: 6,
    flexShrink: 1,
  },
  filterPillsContainer: {
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  filterPillsScroll: {
    gap: 8,
    alignItems: "center",
  },
  resetFilterBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 8,
    gap: 6,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },
  filterPillTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  verifiedFilterPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primaryLighter,
    borderWidth: 1,
    borderColor: "rgba(0, 132, 61, 0.2)",
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 8,
    gap: 6,
  },
  verifiedFilterPillText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.primary,
  },
  searchRowWrapper: {
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  typeChipRow: {
    gap: 8,
    paddingBottom: 10,
    alignItems: "center",
  },
  subTypeChip: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  subTypeChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  subTypeChipText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },
  subTypeChipTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  resultsHeaderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    paddingTop: 2,
  },
  resultsCountText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: "400",
  },
  sortPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 8,
    gap: 6,
  },
  sortPillBtnText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.text,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 104,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "flex-start",
  },
  floatingMapWrapper: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
  },
  floatingMapBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.text,
    paddingHorizontal: 16,
    height: 40,
    borderRadius: 8,
    gap: 8,
    shadowColor: "#181816",
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 4,
  },
  floatingMapBtnText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "600",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(24, 24, 22, 0.55)",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  modalSheet: {
    width: "100%",
    maxWidth: 540,
    backgroundColor: colors.cardBg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  modalCloseBtn: {
    padding: 4,
  },
  stationOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: 8,
    backgroundColor: colors.background,
  },
  stationOptionActive: {
    backgroundColor: colors.primaryLighter,
    borderColor: colors.primary,
  },
  stationOptionName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  stationOptionNameActive: {
    color: colors.primary,
  },
  stationOptionAddress: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  compareBarWrapper: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    alignItems: "center",
  },
  compareBar: {
    width: "100%",
    maxWidth: 720,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#181816",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  compareBarTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  compareBarSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  compareTable: {
    flexDirection: "row",
    gap: 12,
    paddingBottom: 8,
  },
  compareCol: {
    width: 240,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: 14,
  },
  compareModelBrand: {
    fontSize: 11,
    color: colors.textSubtle,
    fontWeight: "500",
  },
  compareModelName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    marginTop: 2,
    marginBottom: 10,
    minHeight: 38,
  },
  compareRow: {
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingVertical: 8,
  },
  compareRowLabel: {
    fontSize: 11,
    color: colors.textSubtle,
    marginBottom: 2,
  },
  compareRowValue: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.text,
  },
  compareRowPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
    fontFamily: fonts.mono,
  },
});
