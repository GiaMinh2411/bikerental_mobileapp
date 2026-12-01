import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  TouchableOpacity,
  Modal,
  Platform,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import {
  fetchModels,
  fetchStations,
  fetchTypes,
  toggleFavorite,
} from "../slices/data";
import {
  Input,
  BikeCard,
  BikeCardSkeleton,
  EmptyState,
  Button,
} from "../components/ui";
import { calculateDistanceKm } from "../components/StationMap";
import {
  extractModelAttributes,
  getStationDistrict,
  SizeFilter,
  EquipmentFilter,
  PackageMode,
  BatteryRangeFilter,
} from "../utils/bikeFilters";
import { colors, fonts, radii } from "../theme/config";
import { formatVND } from "../utils/format";

type PricePreset = "all" | "under25" | "25to40" | "40to60" | "above60" | "custom";
type SortOption =
  | "price_asc"
  | "price_desc"
  | "popular"
  | "nearest"
  | "rating_desc";

const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: "price_asc", label: "Giá: Thấp đến cao" },
  { key: "price_desc", label: "Giá: Cao đến thấp" },
  { key: "popular", label: "Phổ biến nhất" },
  { key: "rating_desc", label: "Đánh giá cao nhất" },
  { key: "nearest", label: "Gần tôi nhất" },
];

const SIZE_OPTIONS: { key: SizeFilter; label: string }[] = [
  { key: "all", label: "Mọi chiều cao" },
  { key: "kids", label: "Trẻ em (< 1m45)" },
  { key: "s", label: "Size S (1m45–1m62)" },
  { key: "m", label: "Size M (1m60–1m75)" },
  { key: "l", label: "Size L (Trên 1m72)" },
];

const EQUIPMENT_OPTIONS: { key: EquipmentFilter; label: string }[] = [
  { key: "basket", label: "Có giỏ xe" },
  { key: "rack", label: "Có baga / Chở đồ" },
  { key: "qr", label: "Khóa QR" },
  { key: "alloy", label: "Khung nhôm / Carbon" },
  { key: "light", label: "Có đèn chiếu sáng" },
  { key: "helmet", label: "Kèm mũ bảo hiểm" },
];

const BATTERY_OPTIONS: { key: BatteryRangeFilter; label: string }[] = [
  { key: "all", label: "Mọi quãng đường" },
  { key: "under60", label: "40 – 60 km" },
  { key: "60to85", label: "60 – 85 km" },
  { key: "above90", label: "Trên 90 km" },
];

export const ModelsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { models, types, stations, favorites, isLoadingModels, searchContext } =
    useAppSelector((state) => state.data);

  const parseParamId = (val: unknown): number | undefined => {
    if (val === undefined || val === null || val === "") return undefined;
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const initialTypeParam = parseParamId(route.params?.selectedType);
  const initialStationParam = parseParamId(route.params?.selectedStation);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Primary category + type (unified without redundant rows)
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "self" | "electric"
  >(
    route.params?.category === "electric" ||
      route.params?.category === "self" ||
      route.params?.category === "all"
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

  // Extended filters
  const [packageMode, setPackageMode] = useState<PackageMode>("hour");
  const [pricePreset, setPricePreset] = useState<PricePreset>("all");
  const [minHourlyPrice, setMinHourlyPrice] = useState<number>(15000);
  const [maxHourlyPrice, setMaxHourlyPrice] = useState<number>(80000);
  const [selectedSize, setSelectedSize] = useState<SizeFilter>("all");
  const [minGroupBikes, setMinGroupBikes] = useState<number>(1);
  const [batteryRange, setBatteryRange] = useState<BatteryRangeFilter>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedEquipments, setSelectedEquipments] = useState<
    EquipmentFilter[]
  >([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(0);

  // Geolocation for distance & nearest sort
  const [userCoords, setUserCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  // Sorting & Modals
  const [sortBy, setSortBy] = useState<SortOption>("price_asc");
  const [isStationModalVisible, setIsStationModalVisible] = useState(false);
  const [isFilterDrawerVisible, setIsFilterDrawerVisible] = useState(false);
  const [isSortModalVisible, setIsSortModalVisible] = useState(false);

  // Comparison
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [isCompareModalVisible, setIsCompareModalVisible] = useState(false);

  useEffect(() => {
    if (types.length === 0) dispatch(fetchTypes());
    if (stations.length === 0) dispatch(fetchStations());
  }, [dispatch, types.length, stations.length]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 220);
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
      })
    );
  }, [dispatch, debouncedQuery, selectedCategory, selectedType, selectedStation]);

  const requestLocationForFilter = () => {
    if (
      Platform.OS === "web" &&
      typeof navigator !== "undefined" &&
      navigator.geolocation
    ) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {
          setUserCoords({ latitude: 10.7769, longitude: 106.7009 });
        },
        { timeout: 5000, maximumAge: 60000 }
      );
    } else {
      setUserCoords({ latitude: 10.7769, longitude: 106.7009 });
    }
  };

  const effectiveCoords = userCoords || {
    latitude: 10.7769,
    longitude: 106.7009,
  };

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    models.forEach((m) => {
      if (m.brand) set.add(m.brand);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }, [models]);

  const currentStationObj = stations.find((s) => s.id === selectedStation);
  const stationDisplayName = currentStationObj
    ? currentStationObj.name
    : "TP. Hồ Chí Minh (Tất cả trạm)";

  const getModelMinDistance = useMemo(() => {
    return (m: (typeof models)[number]): number | undefined => {
      const candidateStations = (m.bikes || [])
        .filter((b) => b.status === "ACTIVE" && b.station)
        .map((b) => b.station!);
      if (candidateStations.length === 0) return undefined;
      const distances = candidateStations.map((st) =>
        calculateDistanceKm(
          effectiveCoords.latitude,
          effectiveCoords.longitude,
          st.latitude,
          st.longitude
        )
      );
      return Math.min(...distances);
    };
  }, [effectiveCoords.latitude, effectiveCoords.longitude]);

  const filteredModels = useMemo(() => {
    const list = models.filter((m) => {
      const attrs = extractModelAttributes(m, selectedStation);

      // Flexible Price Filter
      if (pricePreset === "under25" && attrs.minPrice >= 25000) return false;
      if (
        pricePreset === "25to40" &&
        (attrs.minPrice < 25000 || attrs.minPrice > 40000)
      )
        return false;
      if (
        pricePreset === "40to60" &&
        (attrs.minPrice < 40000 || attrs.minPrice > 60000)
      )
        return false;
      if (pricePreset === "above60" && attrs.minPrice <= 60000) return false;
      if (
        pricePreset === "custom" &&
        (attrs.minPrice < minHourlyPrice || attrs.minPrice > maxHourlyPrice)
      )
        return false;

      // Rider height / frame size
      if (selectedSize !== "all" && !attrs.sizes.includes(selectedSize)) {
        return false;
      }

      // Group availability
      if (minGroupBikes > 1 && attrs.activeBikesCount < minGroupBikes) {
        return false;
      }

      // Battery range (for electric bikes)
      if (batteryRange !== "all") {
        if (!attrs.isElectric || attrs.batteryRangeKm === null) return false;
        if (batteryRange === "under60" && attrs.batteryRangeKm > 60) return false;
        if (
          batteryRange === "60to85" &&
          (attrs.batteryRangeKm < 60 || attrs.batteryRangeKm > 85)
        )
          return false;
        if (batteryRange === "above90" && attrs.batteryRangeKm < 90)
          return false;
      }

      // Brand
      if (selectedBrand !== "all" && m.brand !== selectedBrand) {
        return false;
      }

      // Equipment multi-select
      if (selectedEquipments.length > 0) {
        const hasAll = selectedEquipments.every((eq) =>
          attrs.equipments.includes(eq)
        );
        if (!hasAll) return false;
      }

      // Rating
      if (minRating > 0 && attrs.effectiveRating < minRating) {
        return false;
      }

      // District filter
      if (selectedDistrict !== "all") {
        const hasStationInDistrict = (m.bikes || []).some(
          (b) =>
            b.status === "ACTIVE" &&
            b.station &&
            getStationDistrict(b.station.address) === selectedDistrict
        );
        if (!hasStationInDistrict) return false;
      }

      // Max distance radius
      if (maxDistanceKm > 0) {
        const dist = getModelMinDistance(m);
        if (dist === undefined || dist > maxDistanceKm) return false;
      }

      return true;
    });

    // Sort results
    const sorted = [...list];
    sorted.sort((a, b) => {
      const aAttr = extractModelAttributes(a, selectedStation);
      const bAttr = extractModelAttributes(b, selectedStation);
      if (sortBy === "price_asc") return aAttr.minPrice - bAttr.minPrice;
      if (sortBy === "price_desc") return bAttr.minPrice - aAttr.minPrice;
      if (sortBy === "rating_desc") {
        if (bAttr.effectiveRating !== aAttr.effectiveRating) {
          return bAttr.effectiveRating - aAttr.effectiveRating;
        }
        return bAttr.reviewCount - aAttr.reviewCount;
      }
      if (sortBy === "popular") {
        return bAttr.popularityScore - aAttr.popularityScore;
      }
      if (sortBy === "nearest") {
        const da = getModelMinDistance(a) ?? 999;
        const db = getModelMinDistance(b) ?? 999;
        return da - db;
      }
      return 0;
    });
    return sorted;
  }, [
    models,
    selectedStation,
    pricePreset,
    minHourlyPrice,
    maxHourlyPrice,
    selectedSize,
    minGroupBikes,
    batteryRange,
    selectedBrand,
    selectedEquipments,
    minRating,
    selectedDistrict,
    maxDistanceKm,
    sortBy,
    getModelMinDistance,
  ]);

  // Count active non-default filters for badge & clear button
  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; onClear: () => void }[] = [];
    if (query.trim()) {
      chips.push({
        key: "q",
        label: `Từ khóa: "${query.trim()}"`,
        onClear: () => setQuery(""),
      });
    }
    if (selectedStation !== undefined) {
      chips.push({
        key: "station",
        label: `Trạm: ${stationDisplayName}`,
        onClear: () => setSelectedStation(undefined),
      });
    }
    if (selectedCategory !== "all") {
      chips.push({
        key: "cat",
        label:
          selectedCategory === "electric" ? "Xe trợ lực điện" : "Xe tự đạp",
        onClear: () => {
          setSelectedCategory("all");
          setSelectedType(undefined);
          setBatteryRange("all");
        },
      });
    }
    if (selectedType !== undefined && selectedType !== 6) {
      const tName = types.find((t) => t.id === selectedType)?.name || "Dòng xe";
      chips.push({
        key: "type",
        label: `Kiểu: ${tName}`,
        onClear: () => setSelectedType(undefined),
      });
    }
    if (packageMode !== "hour") {
      chips.push({
        key: "pkg",
        label: packageMode === "4h" ? "Gói 4 giờ (-15%)" : "Gói theo ngày (-25%)",
        onClear: () => setPackageMode("hour"),
      });
    }
    if (pricePreset !== "all") {
      const pLabel =
        pricePreset === "under25"
          ? "Dưới 25k/h"
          : pricePreset === "25to40"
            ? "25k–40k/h"
            : pricePreset === "40to60"
              ? "40k–60k/h"
              : pricePreset === "above60"
                ? "Trên 60k/h"
                : `${formatVND(minHourlyPrice)}–${formatVND(maxHourlyPrice)}/h`;
      chips.push({
        key: "price",
        label: `Giá: ${pLabel}`,
        onClear: () => {
          setPricePreset("all");
          setMinHourlyPrice(15000);
          setMaxHourlyPrice(80000);
        },
      });
    }
    if (selectedSize !== "all") {
      const sLabel = SIZE_OPTIONS.find((s) => s.key === selectedSize)?.label;
      chips.push({
        key: "size",
        label: sLabel || selectedSize,
        onClear: () => setSelectedSize("all"),
      });
    }
    if (minGroupBikes > 1) {
      chips.push({
        key: "group",
        label: `Nhóm ${minGroupBikes}+ xe`,
        onClear: () => setMinGroupBikes(1),
      });
    }
    if (batteryRange !== "all") {
      const bLabel = BATTERY_OPTIONS.find((b) => b.key === batteryRange)?.label;
      chips.push({
        key: "battery",
        label: `Pin: ${bLabel}`,
        onClear: () => setBatteryRange("all"),
      });
    }
    if (selectedBrand !== "all") {
      chips.push({
        key: "brand",
        label: `Hãng: ${selectedBrand}`,
        onClear: () => setSelectedBrand("all"),
      });
    }
    selectedEquipments.forEach((eq) => {
      const eLabel = EQUIPMENT_OPTIONS.find((e) => e.key === eq)?.label || eq;
      chips.push({
        key: `eq-${eq}`,
        label: eLabel,
        onClear: () =>
          setSelectedEquipments((prev) => prev.filter((item) => item !== eq)),
      });
    });
    if (minRating > 0) {
      chips.push({
        key: "rating",
        label: `Từ ${minRating.toFixed(1)}★`,
        onClear: () => setMinRating(0),
      });
    }
    if (selectedDistrict !== "all") {
      chips.push({
        key: "district",
        label: `Khu vực: ${selectedDistrict}`,
        onClear: () => setSelectedDistrict("all"),
      });
    }
    if (maxDistanceKm > 0) {
      chips.push({
        key: "dist",
        label: `Trong ${maxDistanceKm} km`,
        onClear: () => setMaxDistanceKm(0),
      });
    }
    return chips;
  }, [
    query,
    selectedStation,
    stationDisplayName,
    selectedCategory,
    selectedType,
    types,
    packageMode,
    pricePreset,
    minHourlyPrice,
    maxHourlyPrice,
    selectedSize,
    minGroupBikes,
    batteryRange,
    selectedBrand,
    selectedEquipments,
    minRating,
    selectedDistrict,
    maxDistanceKm,
  ]);

  const advancedFilterCount = useMemo(() => {
    let count = 0;
    if (packageMode !== "hour") count++;
    if (pricePreset !== "all") count++;
    if (selectedSize !== "all") count++;
    if (minGroupBikes > 1) count++;
    if (batteryRange !== "all") count++;
    if (selectedBrand !== "all") count++;
    count += selectedEquipments.length;
    if (minRating > 0) count++;
    if (selectedDistrict !== "all") count++;
    if (maxDistanceKm > 0) count++;
    return count;
  }, [
    packageMode,
    pricePreset,
    selectedSize,
    minGroupBikes,
    batteryRange,
    selectedBrand,
    selectedEquipments,
    minRating,
    selectedDistrict,
    maxDistanceKm,
  ]);

  const resetAllFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setSelectedType(undefined);
    setSelectedStation(undefined);
    setPackageMode("hour");
    setPricePreset("all");
    setMinHourlyPrice(15000);
    setMaxHourlyPrice(80000);
    setSelectedSize("all");
    setMinGroupBikes(1);
    setBatteryRange("all");
    setSelectedBrand("all");
    setSelectedEquipments([]);
    setMinRating(0);
    setSelectedDistrict("all");
    setMaxDistanceKm(0);
    setSortBy("price_asc");
  };

  const toggleEquipment = (eq: EquipmentFilter) => {
    setSelectedEquipments((prev) =>
      prev.includes(eq) ? prev.filter((item) => item !== eq) : [...prev, eq]
    );
  };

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

  const isTabletOrDesktop = width >= 768;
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
  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.key === sortBy)?.label || "Giá: Thấp đến cao";

  const selfSubTypes = types.filter((t) => t.id !== 6);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* 1. TOP HEADER BAR */}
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
            <Ionicons
              name="chevron-down"
              size={14}
              color={colors.primary}
              style={{ marginLeft: 4 }}
            />
          </TouchableOpacity>

          <View style={styles.timePill}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={colors.textMuted}
            />
            <Text style={styles.timePillText} numberOfLines={1}>
              {route.params?.rentalTimeDisplay ||
                searchContext.timeLabel ||
                "Hôm nay: 08:00 - 18:00"}
            </Text>
          </View>
        </View>
      </View>

      {/* 2. SEARCH + COMPACT FILTER CONTROLS */}
      <View style={styles.searchRowWrapper}>
        <View style={{ maxWidth: 1120, width: "100%", alignSelf: "center" }}>
          <View style={styles.searchTopFlex}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Input
                value={query}
                onChangeText={setQuery}
                placeholder="Tìm theo tên xe, thương hiệu (Giant, Trek, VinFast, HIMO...)"
                style={{ marginBottom: 0 }}
              />
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Mở bộ lọc nâng cao"
              style={[
                styles.allFiltersBtn,
                advancedFilterCount > 0 && styles.allFiltersBtnActive,
              ]}
              onPress={() => setIsFilterDrawerVisible(true)}
            >
              <Ionicons
                name="options-outline"
                size={15}
                color={advancedFilterCount > 0 ? colors.white : colors.text}
              />
              <Text
                style={[
                  styles.allFiltersBtnText,
                  advancedFilterCount > 0 && styles.allFiltersBtnTextActive,
                ]}
              >
                {advancedFilterCount > 0
                  ? `Bộ lọc (${advancedFilterCount})`
                  : "Bộ lọc"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* UNIFIED PRIMARY FILTER BAR (NO DUPLICATES, CONSISTENT ACTIVE STATE) */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterPillsScroll}
          >
            {/* Engine / Category Switch */}
            <TouchableOpacity
              accessibilityRole="button"
              style={[
                styles.filterPill,
                selectedCategory === "all" && styles.filterPillActive,
              ]}
              onPress={() => {
                setSelectedCategory("all");
                setSelectedType(undefined);
                setBatteryRange("all");
              }}
            >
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
                setBatteryRange("all");
                if (selectedType === 6) setSelectedType(undefined);
              }}
            >
              <Ionicons
                name="bicycle-outline"
                size={14}
                color={
                  selectedCategory === "self" ? colors.white : colors.textMuted
                }
              />
              <Text
                style={[
                  styles.filterPillText,
                  selectedCategory === "self" && styles.filterPillTextActive,
                ]}
              >
                Xe tự đạp (21 mẫu)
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
                name="flash-outline"
                size={13}
                color={
                  selectedCategory === "electric"
                    ? colors.white
                    : colors.textMuted
                }
              />
              <Text
                style={[
                  styles.filterPillText,
                  selectedCategory === "electric" &&
                    styles.filterPillTextActive,
                ]}
              >
                Xe trợ lực điện (12 mẫu)
              </Text>
            </TouchableOpacity>

            {/* Quick Rental Package Selector */}
            <TouchableOpacity
              accessibilityRole="button"
              style={[
                styles.filterPill,
                packageMode !== "hour" && styles.filterPillActive,
              ]}
              onPress={() => {
                if (packageMode === "hour") setPackageMode("4h");
                else if (packageMode === "4h") setPackageMode("day");
                else setPackageMode("hour");
              }}
            >
              <Ionicons
                name="time-outline"
                size={13}
                color={
                  packageMode !== "hour" ? colors.white : colors.textMuted
                }
              />
              <Text
                style={[
                  styles.filterPillText,
                  packageMode !== "hour" && styles.filterPillTextActive,
                ]}
              >
                {packageMode === "hour"
                  ? "Gói: Theo giờ"
                  : packageMode === "4h"
                    ? "Gói 4 giờ (-15%)"
                    : "Gói theo ngày (-25%)"}
              </Text>
            </TouchableOpacity>

            {/* Quick Price Presets */}
            <TouchableOpacity
              accessibilityRole="button"
              style={[
                styles.filterPill,
                pricePreset !== "all" && styles.filterPillActive,
              ]}
              onPress={() => {
                if (pricePreset === "all") setPricePreset("under25");
                else if (pricePreset === "under25") setPricePreset("25to40");
                else if (pricePreset === "25to40") setPricePreset("40to60");
                else if (pricePreset === "40to60") setPricePreset("above60");
                else setPricePreset("all");
              }}
            >
              <Ionicons
                name="pricetag-outline"
                size={13}
                color={
                  pricePreset !== "all" ? colors.white : colors.textMuted
                }
              />
              <Text
                style={[
                  styles.filterPillText,
                  pricePreset !== "all" && styles.filterPillTextActive,
                ]}
              >
                {pricePreset === "all"
                  ? "Mọi mức giá"
                  : pricePreset === "under25"
                    ? "Dưới 25k/h"
                    : pricePreset === "25to40"
                      ? "25k – 40k/h"
                      : pricePreset === "40to60"
                        ? "40k – 60k/h"
                        : pricePreset === "above60"
                          ? "Trên 60k/h"
                          : `${formatVND(minHourlyPrice)}–${formatVND(maxHourlyPrice)}`}
              </Text>
            </TouchableOpacity>

            {/* Dynamic Battery Range Pill ONLY when viewing E-Bikes */}
            {selectedCategory === "electric" && (
              <TouchableOpacity
                accessibilityRole="button"
                style={[
                  styles.filterPill,
                  batteryRange !== "all" && styles.filterPillActive,
                ]}
                onPress={() => {
                  if (batteryRange === "all") setBatteryRange("under60");
                  else if (batteryRange === "under60") setBatteryRange("60to85");
                  else if (batteryRange === "60to85") setBatteryRange("above90");
                  else setBatteryRange("all");
                }}
              >
                <Ionicons
                  name="battery-charging-outline"
                  size={14}
                  color={
                    batteryRange !== "all" ? colors.white : colors.textMuted
                  }
                />
                <Text
                  style={[
                    styles.filterPillText,
                    batteryRange !== "all" && styles.filterPillTextActive,
                  ]}
                >
                  {batteryRange === "all"
                    ? "Pin: Mọi quãng đường"
                    : batteryRange === "under60"
                      ? "Pin: 40–60 km"
                      : batteryRange === "60to85"
                        ? "Pin: 60–85 km"
                        : "Pin: > 90 km"}
                </Text>
              </TouchableOpacity>
            )}

            {/* Clear Filters Button (Text-labeled, not confusing icon-only) */}
            {activeChips.length > 0 && (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Xóa lọc"
                style={styles.clearAllChipBtn}
                onPress={resetAllFilters}
              >
                <Ionicons name="close-circle-outline" size={14} color={colors.error} />
                <Text style={styles.clearAllChipText}>Xóa lọc</Text>
              </TouchableOpacity>
            )}
          </ScrollView>

          {/* SUB-TYPE STYLES ROW (ONLY SHOWN WHEN NOT LOCKED TO ELECTRIC, SO NO REDUNDANCY) */}
          {selectedCategory !== "electric" && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.typeChipRow}
            >
              {selfSubTypes.map((t) => {
                const active = selectedType === t.id;
                return (
                  <TouchableOpacity
                    key={t.id}
                    accessibilityRole="button"
                    style={[
                      styles.filterPill,
                      active && styles.filterPillActive,
                    ]}
                    onPress={() =>
                      setSelectedType(active ? undefined : t.id)
                    }
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        active && styles.filterPillTextActive,
                      ]}
                    >
                      {t.name}
                    </Text>
                    {active && (
                      <Ionicons
                        name="close"
                        size={12}
                        color={colors.white}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* ACTIVE FILTER CHIPS SUMMARY WITH INDIVIDUAL × REMOVE */}
          {activeChips.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.activeSummaryRow}
            >
              {activeChips.map((chip) => (
                <TouchableOpacity
                  key={chip.key}
                  accessibilityRole="button"
                  accessibilityLabel={`Bỏ lọc ${chip.label}`}
                  style={styles.activeSummaryChip}
                  onPress={chip.onClear}
                >
                  <Text style={styles.activeSummaryText}>{chip.label}</Text>
                  <Ionicons name="close" size={13} color={colors.primary} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {/* RESULTS COUNTER & SORT DROPDOWN */}
          <View style={styles.resultsHeaderRow}>
            <Text style={styles.resultsCountText}>
              Tìm thấy{" "}
              <Text style={{ color: colors.primary, fontWeight: "600" }}>
                {filteredModels.length}
              </Text>{" "}
              mẫu xe đạp sẵn sàng
            </Text>

            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              {isTabletOrDesktop && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Xem bản đồ trạm xe"
                  onPress={() => navigation.navigate("StationsTab")}
                  style={styles.sortPillBtn}
                >
                  <Ionicons
                    name="map-outline"
                    size={13}
                    color={colors.primary}
                  />
                  <Text style={styles.sortPillBtnText}>Bản đồ 6 trạm</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Sắp xếp danh sách"
                onPress={() => setIsSortModalVisible(true)}
                style={styles.sortPillBtn}
              >
                <Ionicons
                  name="swap-vertical"
                  size={13}
                  color={colors.primary}
                />
                <Text style={styles.sortPillBtnText}>{currentSortLabel}</Text>
                <Ionicons
                  name="chevron-down"
                  size={12}
                  color={colors.textSubtle}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* 3. BIKE LIST GRID */}
      <ScrollView
        contentContainerStyle={[styles.listContainer, { alignItems: "center" }]}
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
              description="Hãy thử nới rộng khoảng giá, bỏ bớt tiện ích hoặc xóa một vài bộ lọc."
              actionText="Xóa lọc"
              onAction={resetAllFilters}
            />
          ) : (
            <View style={styles.gridContainer}>
              {filteredModels.map((model) => {
                const distKm =
                  sortBy === "nearest" || maxDistanceKm > 0
                    ? getModelMinDistance(model)
                    : undefined;
                return (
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
                      packageMode={packageMode}
                      distanceLabel={
                        distKm !== undefined ? `Cách ${distKm} km` : undefined
                      }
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
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 4. FLOATING MAP BUTTON OR COMPARISON BAR */}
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

      {/* 5. ADVANCED FILTERS DRAWER / MODAL */}
      <Modal
        visible={isFilterDrawerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsFilterDrawerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { maxWidth: 680, maxHeight: "90%" }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Bộ lọc nâng cao ({filteredModels.length} xe phù hợp)
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setIsFilterDrawerVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* 1. Gói thuê & Khoảng giá */}
              <Text style={styles.drawerSectionTitle}>Gói thuê hiển thị</Text>
              <View style={styles.drawerChipsWrap}>
                {(
                  [
                    { key: "hour", label: "Theo giờ" },
                    { key: "4h", label: "Gói 4 giờ (-15%)" },
                    { key: "day", label: "Theo ngày (-25%)" },
                  ] as const
                ).map((pkg) => {
                  const active = packageMode === pkg.key;
                  return (
                    <TouchableOpacity
                      key={pkg.key}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => setPackageMode(pkg.key)}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {pkg.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.drawerSectionTitle}>Khoảng giá theo giờ</Text>
              <View style={styles.drawerChipsWrap}>
                {(
                  [
                    { key: "all", label: "Mọi mức giá" },
                    { key: "under25", label: "Dưới 25k/h" },
                    { key: "25to40", label: "25k – 40k/h" },
                    { key: "40to60", label: "40k – 60k/h" },
                    { key: "above60", label: "Trên 60k/h" },
                  ] as const
                ).map((p) => {
                  const active = pricePreset === p.key;
                  return (
                    <TouchableOpacity
                      key={p.key}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => setPricePreset(p.key)}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {p.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Range Slider Box */}
              <View style={styles.rangeBox}>
                <View style={styles.rangeHeaderRow}>
                  <Text style={styles.rangeLabel}>
                    Tùy chỉnh: {formatVND(minHourlyPrice)} –{" "}
                    {formatVND(maxHourlyPrice)}/giờ
                  </Text>
                  {pricePreset === "custom" && (
                    <TouchableOpacity onPress={() => setPricePreset("all")}>
                      <Text style={styles.rangeResetText}>Đặt lại</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {Platform.OS === "web" ? (
                  <View style={styles.webSlidersRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.sliderSubLabel}>Giá tối thiểu</Text>
                      {/* @ts-ignore web range input */}
                      <input
                        type="range"
                        min={15000}
                        max={75000}
                        step={5000}
                        value={minHourlyPrice}
                        onChange={(e: any) => {
                          const v = Number(e.target.value);
                          setMinHourlyPrice(Math.min(v, maxHourlyPrice));
                          setPricePreset("custom");
                        }}
                        style={{ width: "100%", accentColor: "#00843D" }}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.sliderSubLabel}>Giá tối đa</Text>
                      {/* @ts-ignore web range input */}
                      <input
                        type="range"
                        min={20000}
                        max={80000}
                        step={5000}
                        value={maxHourlyPrice}
                        onChange={(e: any) => {
                          const v = Number(e.target.value);
                          setMaxHourlyPrice(Math.max(v, minHourlyPrice));
                          setPricePreset("custom");
                        }}
                        style={{ width: "100%", accentColor: "#00843D" }}
                      />
                    </View>
                  </View>
                ) : (
                  <View style={styles.drawerChipsWrap}>
                    <Button
                      title="-5k Max"
                      size="sm"
                      variant="secondary"
                      onPress={() => {
                        setMaxHourlyPrice((prev) => Math.max(minHourlyPrice, prev - 5000));
                        setPricePreset("custom");
                      }}
                    />
                    <Button
                      title="+5k Max"
                      size="sm"
                      variant="secondary"
                      onPress={() => {
                        setMaxHourlyPrice((prev) => Math.min(80000, prev + 5000));
                        setPricePreset("custom");
                      }}
                    />
                  </View>
                )}
              </View>

              {/* 2. Kiểu dáng / Mục đích */}
              <Text style={styles.drawerSectionTitle}>
                Kiểu dáng và mục đích sử dụng
              </Text>
              <View style={styles.drawerChipsWrap}>
                <TouchableOpacity
                  style={[
                    styles.filterPill,
                    selectedType === undefined &&
                      selectedCategory === "all" &&
                      styles.filterPillActive,
                  ]}
                  onPress={() => {
                    setSelectedCategory("all");
                    setSelectedType(undefined);
                  }}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      selectedType === undefined &&
                        selectedCategory === "all" &&
                        styles.filterPillTextActive,
                    ]}
                  >
                    Tất cả dòng xe
                  </Text>
                </TouchableOpacity>
                {types.map((t) => {
                  const active = selectedType === t.id;
                  return (
                    <TouchableOpacity
                      key={t.id}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => {
                        if (active) {
                          setSelectedType(undefined);
                          setSelectedCategory("all");
                        } else {
                          setSelectedType(t.id);
                          setSelectedCategory(t.id === 6 ? "electric" : "self");
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {t.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 3. Kích thước / Chiều cao */}
              <Text style={styles.drawerSectionTitle}>
                Kích thước xe và chiều cao phù hợp
              </Text>
              <View style={styles.drawerChipsWrap}>
                {SIZE_OPTIONS.map((sz) => {
                  const active = selectedSize === sz.key;
                  return (
                    <TouchableOpacity
                      key={sz.key}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => setSelectedSize(sz.key)}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {sz.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 4. Số lượng xe có sẵn (thuê theo nhóm) */}
              <Text style={styles.drawerSectionTitle}>
                Số lượng xe có sẵn (thuê theo nhóm)
              </Text>
              <View style={styles.drawerChipsWrap}>
                {[
                  { count: 1, label: "Bất kỳ (1+)" },
                  { count: 2, label: "Nhóm 2+ xe" },
                  { count: 4, label: "Nhóm 4+ xe" },
                  { count: 6, label: "Nhóm 6+ xe" },
                ].map((grp) => {
                  const active = minGroupBikes === grp.count;
                  return (
                    <TouchableOpacity
                      key={grp.count}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => setMinGroupBikes(grp.count)}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {grp.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 5. Thông số pin / Quãng đường (E-Bike) */}
              <Text style={styles.drawerSectionTitle}>
                Quãng đường pin trợ lực điện (E-Bike)
              </Text>
              <View style={styles.drawerChipsWrap}>
                {BATTERY_OPTIONS.map((bat) => {
                  const active = batteryRange === bat.key;
                  return (
                    <TouchableOpacity
                      key={bat.key}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => {
                        setBatteryRange(bat.key);
                        if (bat.key !== "all") {
                          setSelectedCategory("electric");
                          setSelectedType(6);
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {bat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 6. Thương hiệu */}
              <Text style={styles.drawerSectionTitle}>Thương hiệu</Text>
              <View style={styles.drawerChipsWrap}>
                <TouchableOpacity
                  style={[
                    styles.filterPill,
                    selectedBrand === "all" && styles.filterPillActive,
                  ]}
                  onPress={() => setSelectedBrand("all")}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      selectedBrand === "all" && styles.filterPillTextActive,
                    ]}
                  >
                    Tất cả thương hiệu
                  </Text>
                </TouchableOpacity>
                {availableBrands.map((brand) => {
                  const active = selectedBrand === brand;
                  return (
                    <TouchableOpacity
                      key={brand}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() =>
                        setSelectedBrand(active ? "all" : brand)
                      }
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {brand}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 7. Tiện ích & Trang bị */}
              <Text style={styles.drawerSectionTitle}>
                Tiện ích và trang bị đi kèm
              </Text>
              <View style={styles.drawerChipsWrap}>
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const active = selectedEquipments.includes(eq.key);
                  return (
                    <TouchableOpacity
                      key={eq.key}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => toggleEquipment(eq.key)}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {eq.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 8. Đánh giá */}
              <Text style={styles.drawerSectionTitle}>Đánh giá tối thiểu</Text>
              <View style={styles.drawerChipsWrap}>
                {[
                  { val: 0, label: "Tất cả" },
                  { val: 4.0, label: "Từ 4.0★" },
                  { val: 4.5, label: "Từ 4.5★" },
                  { val: 5.0, label: "5.0★" },
                ].map((r) => {
                  const active = minRating === r.val;
                  return (
                    <TouchableOpacity
                      key={r.val}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => setMinRating(r.val)}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {r.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 9. Khu vực & Khoảng cách */}
              <Text style={styles.drawerSectionTitle}>
                Khu vực trạm và bán kính gần bạn
              </Text>
              <View style={styles.drawerChipsWrap}>
                {["all", "Quận 1", "Quận 4", "Quận 7", "Gò Vấp"].map((dist) => {
                  const active = selectedDistrict === dist;
                  return (
                    <TouchableOpacity
                      key={dist}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => setSelectedDistrict(dist)}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {dist === "all" ? "Tất cả quận" : dist}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={[styles.drawerChipsWrap, { marginTop: 8 }]}>
                {[0, 2, 5, 10].map((km) => {
                  const active = maxDistanceKm === km;
                  return (
                    <TouchableOpacity
                      key={km}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                      onPress={() => {
                        setMaxDistanceKm(km);
                        if (km > 0) requestLocationForFilter();
                      }}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {km === 0 ? "Mọi khoảng cách" : `Trong ${km} km`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.drawerFooter}>
              <Button
                title="Xóa tất cả"
                variant="outline"
                size="sm"
                onPress={resetAllFilters}
              />
              <Button
                title={`Xem ${filteredModels.length} xe phù hợp`}
                variant="primary"
                size="sm"
                onPress={() => setIsFilterDrawerVisible(false)}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* 6. SORT DROPDOWN MODAL */}
      <Modal
        visible={isSortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSortModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsSortModalVisible(false)}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sắp xếp danh sách xe</Text>
              <TouchableOpacity
                onPress={() => setIsSortModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>
            {SORT_OPTIONS.map((opt) => {
              const active = sortBy === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.stationOption,
                    active && styles.stationOptionActive,
                  ]}
                  onPress={() => {
                    if (opt.key === "nearest") requestLocationForFilter();
                    setSortBy(opt.key);
                    setIsSortModalVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.stationOptionName,
                      active && styles.stationOptionNameActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.primary}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* 7. MODAL SO SÁNH XE */}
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
                  const attrs = extractModelAttributes(m, selectedStation);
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
                          {formatVND(attrs.minPrice)}/h
                        </Text>
                      </View>
                      <View style={styles.compareRow}>
                        <Text style={styles.compareRowLabel}>Gói 4 giờ (-15%)</Text>
                        <Text style={styles.compareRowValue}>
                          {formatVND(attrs.package4hPrice)}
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
                          {attrs.activeBikesCount} xe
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

      {/* 8. MODAL CHỌN TRẠM NHẬN XE */}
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
                      selectedStation === undefined &&
                        styles.stationOptionNameActive,
                    ]}
                  >
                    TP. Hồ Chí Minh (Tất cả trạm)
                  </Text>
                  <Text style={styles.stationOptionAddress}>
                    Xem toàn bộ 33 mẫu xe sẵn sàng khắp 6 trạm
                  </Text>
                </View>
                {selectedStation === undefined && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>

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
                        selectedStation === st.id &&
                          styles.stationOptionNameActive,
                      ]}
                    >
                      {st.name}
                    </Text>
                    <Text style={styles.stationOptionAddress}>
                      {st.address}
                    </Text>
                  </View>
                  {selectedStation === st.id && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.primary}
                    />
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
    paddingVertical: 10,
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
    borderColor: "rgba(0, 132, 61, 0.25)",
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
  searchRowWrapper: {
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  searchTopFlex: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  allFiltersBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    gap: 6,
  },
  allFiltersBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  allFiltersBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  allFiltersBtnTextActive: {
    color: colors.white,
  },
  filterPillsScroll: {
    gap: 8,
    alignItems: "center",
    paddingBottom: 8,
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cardBg,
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
  clearAllChipBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: "rgba(220, 38, 38, 0.25)",
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 8,
    gap: 5,
  },
  clearAllChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.error,
  },
  typeChipRow: {
    gap: 8,
    paddingBottom: 8,
    alignItems: "center",
  },
  activeSummaryRow: {
    gap: 8,
    paddingBottom: 8,
    alignItems: "center",
  },
  activeSummaryChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLighter,
    borderWidth: 1,
    borderColor: "rgba(0, 132, 61, 0.25)",
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 6,
    gap: 5,
  },
  activeSummaryText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.primary,
  },
  resultsHeaderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    paddingTop: 4,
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
    marginBottom: 14,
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
  drawerSectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    marginTop: 14,
    marginBottom: 8,
  },
  drawerChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  rangeBox: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    padding: 12,
    marginTop: 10,
  },
  rangeHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  rangeLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    fontFamily: fonts.mono,
  },
  rangeResetText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  webSlidersRow: {
    flexDirection: "row",
    gap: 16,
  },
  sliderSubLabel: {
    fontSize: 11,
    color: colors.textSubtle,
    marginBottom: 4,
  },
  drawerFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 14,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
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
