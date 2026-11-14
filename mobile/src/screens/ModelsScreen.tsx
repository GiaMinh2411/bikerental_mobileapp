import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchModels, fetchStations, fetchTypes, toggleFavorite } from "../slices/data";
import { Input, BikeCard, EmptyState } from "../components/ui";
import { colors } from "../theme/config";

export const ModelsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { models, types, stations, favorites, isLoadingModels } =
    useAppSelector((state) => state.data);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "self" | "electric">(
    route.params?.category ||
      (route.params?.selectedType === 6
        ? "electric"
        : route.params?.selectedType
        ? "self"
        : "all")
  );
  const [selectedType, setSelectedType] = useState<number | undefined>(
    route.params?.selectedType
  );
  const [selectedStation, setSelectedStation] = useState<number | undefined>(
    route.params?.selectedStation
  );
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc" | "name">(
    "price_asc"
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (route.params?.category !== undefined) {
      setSelectedCategory(route.params.category);
    } else if (route.params?.selectedType === 6) {
      setSelectedCategory("electric");
    } else if (route.params?.selectedType !== undefined) {
      setSelectedCategory("self");
    }
    if (route.params?.selectedType !== undefined) {
      setSelectedType(route.params.selectedType);
    }
    if (route.params?.selectedStation !== undefined) {
      setSelectedStation(route.params.selectedStation);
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

  const numColumns = width >= 1000 ? 3 : width >= 640 ? 2 : 1;
  const cardWidth =
    numColumns === 1 ? "100%" : numColumns === 2 ? "48.5%" : "31.8%";

  const isFav = (id: number) => favorites.some((f) => f.id === id);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* SEARCH AND FILTER BAR */}
      <View style={styles.filterBar}>
        <View style={{ maxWidth: 1120, width: "100%", alignSelf: "center" }}>
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm theo tên xe, thương hiệu..."
            style={{ marginBottom: 10 }}
          />

          {/* CATEGORY TABS: TẤT CẢ XE / XE TỰ ĐẠP / XE TRỢ LỰC ĐIỆN */}
          <View style={styles.categorySegmentRow}>
            <TouchableOpacity
              accessibilityRole="button"
              style={[
                styles.categorySegmentBtn,
                selectedCategory === "all" && styles.categorySegmentBtnActive,
              ]}
              onPress={() => {
                setSelectedCategory("all");
                setSelectedType(undefined);
              }}
            >
              <Ionicons
                name="apps"
                size={14}
                color={selectedCategory === "all" ? colors.white : colors.text}
              />
              <Text
                style={[
                  styles.categorySegmentText,
                  selectedCategory === "all" && styles.categorySegmentTextActive,
                ]}
              >
                Tất cả xe
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              style={[
                styles.categorySegmentBtn,
                selectedCategory === "self" && styles.categorySegmentBtnActive,
              ]}
              onPress={() => {
                setSelectedCategory("self");
                if (selectedType === 6) setSelectedType(undefined);
              }}
            >
              <Ionicons
                name="bicycle"
                size={15}
                color={selectedCategory === "self" ? colors.white : colors.text}
              />
              <Text
                style={[
                  styles.categorySegmentText,
                  selectedCategory === "self" && styles.categorySegmentTextActive,
                ]}
              >
                Xe tự đạp
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              style={[
                styles.categorySegmentBtn,
                selectedCategory === "electric" && styles.categorySegmentBtnActive,
              ]}
              onPress={() => {
                setSelectedCategory("electric");
                setSelectedType(6);
              }}
            >
              <Ionicons
                name="flash"
                size={14}
                color={selectedCategory === "electric" ? colors.white : colors.text}
              />
              <Text
                style={[
                  styles.categorySegmentText,
                  selectedCategory === "electric" && styles.categorySegmentTextActive,
                ]}
              >
                Xe trợ lực điện
              </Text>
            </TouchableOpacity>
          </View>

          {/* TYPE CHIPS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            <TouchableOpacity
              accessibilityRole="button"
              style={[
                styles.chip,
                (selectedType === undefined ||
                  (selectedCategory === "electric" && selectedType === 6)) &&
                  styles.chipActive,
              ]}
              onPress={() =>
                setSelectedType(
                  selectedCategory === "electric" ? 6 : undefined
                )
              }
            >
              <Text
                style={[
                  styles.chipText,
                  (selectedType === undefined ||
                    (selectedCategory === "electric" && selectedType === 6)) &&
                    styles.chipTextActive,
                ]}
              >
                {selectedCategory === "electric"
                  ? "Tất cả xe trợ lực (3)"
                  : selectedCategory === "self"
                  ? "Tất cả xe tự đạp (21)"
                  : "Tất cả loại"}
              </Text>
            </TouchableOpacity>

            {displayedTypes.map((t) => (
              <TouchableOpacity
                key={t.id}
                accessibilityRole="button"
                style={[
                  styles.chip,
                  selectedType === t.id && styles.chipActive,
                ]}
                onPress={() =>
                  setSelectedType(selectedType === t.id ? undefined : t.id)
                }
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedType === t.id && styles.chipTextActive,
                  ]}
                >
                  {t.name === "Xe điện" ? "Xe trợ lực điện" : t.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* SORT AND STATION BAR */}
          <View style={styles.sortBar}>
            <View style={styles.sortItem}>
              <Text style={styles.sortLabel}>Sắp xếp: </Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  if (sortBy === "price_asc") setSortBy("price_desc");
                  else if (sortBy === "price_desc") setSortBy("name");
                  else setSortBy("price_asc");
                }}
                style={styles.sortButton}
              >
                <Text style={styles.sortButtonText}>
                  {sortBy === "price_asc"
                    ? "Giá tăng dần"
                    : sortBy === "price_desc"
                      ? "Giá giảm dần"
                      : "Tên A-Z"}
                </Text>
                <Ionicons
                  name="swap-vertical"
                  size={14}
                  color={colors.primary}
                  style={{ marginLeft: 4 }}
                />
              </TouchableOpacity>
            </View>

            {selectedStation && (
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.clearStationChip}
                onPress={() => setSelectedStation(undefined)}
              >
                <Text style={styles.clearStationText}>
                  Trạm #{selectedStation} ✕
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* BIKE LIST */}
      <ScrollView
        contentContainerStyle={[
          styles.listContainer,
          { alignItems: "center" },
        ]}
      >
        <View style={{ width: "100%", maxWidth: 1120 }}>
          {isLoadingModels ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginTop: 40 }}
            />
          ) : models.length === 0 ? (
            <EmptyState
              title="Không tìm thấy xe phù hợp"
              description="Hãy thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc khác."
              actionText="Xóa bộ lọc"
              onAction={() => {
                setQuery("");
                setSelectedCategory("all");
                setSelectedType(undefined);
                setSelectedStation(undefined);
              }}
            />
          ) : (
            <View style={styles.gridContainer}>
              {models.map((model) => (
                <View key={model.id} style={{ width: cardWidth }}>
                  <BikeCard
                    model={model}
                    isFavorite={isFav(model.id)}
                    onToggleFavorite={() =>
                      dispatch(
                        toggleFavorite({
                          model,
                          isFavorite: isFav(model.id),
                        })
                      )
                    }
                    onPress={() =>
                      navigation.navigate("ModelDetail", { id: model.id })
                    }
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  filterBar: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  categorySegmentRow: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 3,
    marginBottom: 10,
    gap: 4,
  },
  categorySegmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 9,
    gap: 6,
  },
  categorySegmentBtnActive: {
    backgroundColor: colors.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categorySegmentText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textMuted,
  },
  categorySegmentTextActive: {
    color: colors.white,
    fontWeight: "800",
  },
  chipRow: {
    gap: 8,
    paddingBottom: 6,
  },
  chip: {
    backgroundColor: colors.borderLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
  },
  chipTextActive: {
    color: colors.white,
  },
  sortBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  sortItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  sortLabel: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  clearStationChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  clearStationText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});

