import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TextStyle,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radii, fonts } from "../theme/config";
import { formatVND, getImageUrl } from "../utils/format";
import { extractModelAttributes, PackageMode } from "../utils/bikeFilters";
import { BikeModel, RentalStatus, Station } from "../types";

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: "left" | "right";
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  size?: "sm" | "md" | "lg";
  accessibilityLabel?: string;
  testID?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  icon,
  iconPosition = "left",
  style,
  textStyle,
  size = "md",
  accessibilityLabel,
  testID,
}) => {
  const getBackgroundColor = (pressed: boolean) => {
    if (disabled) return colors.surfaceSunken;
    if (variant === "primary") return pressed ? colors.primaryHover : colors.primary;
    if (variant === "secondary") return pressed ? colors.surfaceSunken : colors.surfaceRaised;
    if (variant === "danger") return pressed ? "#991B1B" : colors.error;
    if (variant === "outline" || variant === "ghost") {
      return pressed ? colors.surfaceRaised : "transparent";
    }
    return colors.primary;
  };

  const getTextColor = () => {
    if (disabled) return colors.textSubtle;
    if (variant === "primary" || variant === "danger") return colors.white;
    if (variant === "secondary" || variant === "outline") return colors.text;
    if (variant === "ghost") return colors.primary;
    return colors.white;
  };

  const getBorderColor = () => {
    if (disabled) return "transparent";
    if (variant === "outline" || variant === "secondary") return colors.border;
    return "transparent";
  };

  const height = size === "sm" ? 36 : size === "lg" ? 48 : 42;
  const paddingHorizontal = size === "sm" ? 14 : size === "lg" ? 20 : 16;
  const fontSize = size === "sm" ? 13 : size === "lg" ? 15 : 14;

  return (
    <Pressable
      role="button"
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      testID={testID}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.buttonBase,
        {
          height,
          minHeight: height,
          paddingHorizontal,
          backgroundColor: getBackgroundColor(pressed),
          borderColor: getBorderColor(),
          borderWidth: variant === "outline" || variant === "secondary" ? 1 : 0,
          transform: [{ scale: pressed && !disabled && !loading ? 0.98 : 1 }],
          opacity: disabled ? 0.65 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <View style={styles.buttonContent}>
          {icon && iconPosition === "left" && (
            <Ionicons
              name={icon}
              size={16}
              color={getTextColor()}
              style={{ marginRight: 6, flexShrink: 0 }}
            />
          )}
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[
              styles.buttonText,
              { color: getTextColor(), fontSize },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === "right" && (
            <Ionicons
              name={icon}
              size={16}
              color={getTextColor()}
              style={{ marginLeft: 6, flexShrink: 0 }}
            />
          )}
        </View>
      )}
    </Pressable>
  );
};

export interface InputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  multiline?: boolean;
  numberOfLines?: number;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  editable?: boolean;
  testID?: string;
  accessibilityLabel?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry,
  keyboardType = "default",
  autoCapitalize = "none",
  multiline = false,
  numberOfLines = 1,
  style,
  inputStyle,
  editable = true,
  testID,
  accessibilityLabel,
}) => {
  return (
    <View style={[styles.inputContainer, style]}>
      {label ? (
        <Text
          nativeID={label}
          style={styles.inputLabel}
          accessibilityRole="text"
        >
          {label}
        </Text>
      ) : null}
      <TextInput
        accessibilityLabel={accessibilityLabel || label || placeholder}
        aria-label={label || placeholder}
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        numberOfLines={numberOfLines}
        editable={editable}
        style={[
          styles.textInput,
          {
            borderColor: error ? colors.error : colors.border,
            minHeight: multiline ? 80 : 44,
            backgroundColor: editable ? colors.white : colors.surfaceRaised,
          },
          inputStyle as any,
        ]}
      />
      {error ? <Text style={styles.inputError}>{error}</Text> : null}
    </View>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}> = ({ children, style, onPress }) => {
  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[styles.card, style]}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
};

export const Badge: React.FC<{
  label: string;
  color?: string;
  bg?: string;
  size?: "sm" | "md";
}> = ({ label, color = colors.textMuted, bg = colors.surfaceRaised, size = "md" }) => {
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bg,
          paddingHorizontal: size === "sm" ? 8 : 10,
          paddingVertical: size === "sm" ? 2 : 4,
        },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          { color, fontSize: size === "sm" ? 12 : 13 },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

export const StatusBadge: React.FC<{ status: RentalStatus | string }> = ({
  status,
}) => {
  let label = "Đã đặt";
  let bg = colors.warningLight;
  let color = colors.warning;

  if (status === "ONGOING") {
    label = "Đang thuê";
    bg = colors.successLight;
    color = colors.success;
  } else if (status === "COMPLETED") {
    label = "Hoàn thành";
    bg = colors.primaryLight;
    color = colors.primary;
  } else if (status === "CANCELLED") {
    label = "Đã hủy";
    bg = colors.surfaceRaised;
    color = colors.textSubtle;
  }

  return <Badge label={label} bg={bg} color={color} />;
};

export const BikeCard: React.FC<{
  model: BikeModel;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  isComparing?: boolean;
  onToggleCompare?: () => void;
  packageMode?: PackageMode;
  distanceLabel?: string;
  style?: StyleProp<ViewStyle>;
}> = React.memo(
  ({
    model,
    onPress,
    isFavorite = false,
    onToggleFavorite,
    isComparing = false,
    onToggleCompare,
    packageMode = "hour",
    distanceLabel,
    style,
  }) => {
  const attrs = extractModelAttributes(model);
  const {
    minPrice,
    package4hPrice,
    packageDayPrice,
    isElectric,
    batteryRangeKm,
    activeBikesCount,
  } = attrs;

  const imagePath =
    model.images && model.images.length > 0
      ? model.images[0].path
      : `/media/bike-${model.id}.webp`;

  const stationName =
    model.bikes && model.bikes.length > 0 && model.bikes[0].station
      ? model.bikes[0].station.name
      : "Trạm Trung tâm";

  const isTandem =
    model.type_id === 8 || /đôi|tandem/i.test(model.type?.name || "");

  const isKids =
    model.type_id === 7 || /trẻ|bé|kid/i.test(model.type?.name || "");

  const isFolding =
    model.type_id === 5 || /gấp/i.test(model.type?.name || "");

  let featureTagIcon: keyof typeof Ionicons.glyphMap = "basket-outline";
  let featureTagLabel = "Có giỏ xe";
  if (isElectric) {
    featureTagIcon = "flash-outline";
    featureTagLabel = batteryRangeKm ? `Pin ~${batteryRangeKm} km` : "Pin 60 km";
  } else if (isFolding) {
    featureTagIcon = "resize-outline";
    featureTagLabel = "Gấp gọn";
  } else if (isTandem) {
    featureTagIcon = "people-outline";
    featureTagLabel = "2 người lái";
  } else if (isKids) {
    featureTagIcon = "shield-checkmark-outline";
    featureTagLabel = "Bánh phụ an toàn";
  } else if (model.type_id === 2 || model.type_id === 3) {
    featureTagIcon = "settings-outline";
    featureTagLabel = "Bộ đề Shimano";
  }

  const primaryPrice =
    packageMode === "4h"
      ? package4hPrice
      : packageMode === "day"
        ? packageDayPrice
        : minPrice;
  const primaryUnit =
    packageMode === "4h" ? "/4 giờ" : packageMode === "day" ? "/ngày" : "/giờ";
  const secondaryLine =
    packageMode === "hour"
      ? `${formatVND(package4hPrice)} gói 4 giờ`
      : `${formatVND(minPrice)}/giờ lẻ`;

  const hasRealRating =
    typeof model.review_count === "number" && model.review_count > 0;
  const displayRating =
    hasRealRating && model.rating_average
      ? model.rating_average.toFixed(1)
      : "5.0";
  const displayReviewMeta = hasRealRating
    ? `${model.review_count} đánh giá`
    : "Sẵn sàng đặt";

  return (
    <Card style={[styles.bikeCard, style]}>
      {/* CLEAN PHOTO CANVAS */}
      <View style={styles.bikeImageWrapper}>
        <Image
          source={{ uri: getImageUrl(imagePath, true) }}
          style={styles.bikeImage}
          resizeMode="contain"
        />

        {onToggleCompare && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`So sánh ${model.name}`}
            style={[
              styles.compareChipBtn,
              isComparing && styles.compareChipBtnActive,
            ]}
            onPress={onToggleCompare}
          >
            <Ionicons
              name={isComparing ? "checkmark" : "git-compare-outline"}
              size={12}
              color={isComparing ? colors.white : colors.textMuted}
            />
            <Text
              style={[
                styles.compareChipText,
                isComparing && styles.compareChipTextActive,
              ]}
            >
              {isComparing ? "Đang chọn" : "So sánh"}
            </Text>
          </TouchableOpacity>
        )}

        {onToggleFavorite && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Yêu thích ${model.name}`}
            style={styles.favButton}
            onPress={onToggleFavorite}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={16}
              color={isFavorite ? colors.error : colors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* BIKE DETAILS BODY */}
      <View style={styles.bikeInfo}>
        <View style={styles.bikeTopBlock}>
          {/* QUIET META ROW: TYPE + FEATURE */}
          <View style={styles.featureTagsRow}>
            <Text style={styles.bikeTypeMeta}>
              {isElectric ? "Xe trợ lực điện" : model.type?.name || "Xe tự đạp"}
            </Text>
            <Text style={styles.metaDotSep}>·</Text>
            <View style={styles.featureInline}>
              <Ionicons name={featureTagIcon} size={13} color={colors.textSubtle} />
              <Text style={styles.featureInlineText}>{featureTagLabel}</Text>
            </View>
          </View>

          {/* BIKE NAME */}
          <Text style={styles.bikeName} numberOfLines={1}>
            {model.name}
          </Text>

          {/* SPECS LINE */}
          <Text style={styles.bikeSpecsLine} numberOfLines={1}>
            {model.brand} · Khung nhôm · Khóa QR
          </Text>

          {/* SIGNATURE DETAIL: GREEN STATUS DOT + STATION */}
          <View style={styles.bikeLocationRow}>
            <View style={styles.signatureDot} />
            <Text style={styles.bikeLocationText} numberOfLines={1}>
              {stationName} · Còn {activeBikesCount} xe
              {distanceLabel ? ` · ${distanceLabel}` : ""}
            </Text>
          </View>
        </View>

        <View style={styles.bikeBottomBlock}>
          <View style={styles.bikeCardDivider} />

          <View style={styles.bikeFooterRow}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color="#D97706" />
              <Text style={styles.ratingText}>{displayRating}</Text>
              <Text style={styles.tripsText}>· {displayReviewMeta}</Text>
            </View>

            <View style={styles.priceContainer}>
              <View style={styles.priceRow}>
                <Text style={styles.priceAmount}>{formatVND(primaryPrice)}</Text>
                <Text style={styles.priceUnit}>{primaryUnit}</Text>
              </View>
              <Text style={styles.subPricePackage}>{secondaryLine}</Text>
            </View>
          </View>

          <Button
            title={`Xem xe ${model.name}`}
            accessibilityLabel={`Xem xe ${model.name}`}
            variant="secondary"
            size="sm"
            onPress={onPress}
            style={{ marginTop: 12 }}
          />
        </View>
      </View>
    </Card>
  );
});

export const BikeCardSkeleton: React.FC<{ style?: StyleProp<ViewStyle> }> = ({
  style,
}) => (
  <Card style={[styles.bikeCard, style]}>
    <View style={[styles.bikeImageWrapper, { backgroundColor: colors.surfaceRaised }]} />
    <View style={styles.bikeInfo}>
      <View style={[styles.skeletonLine, { width: "45%", height: 12 }]} />
      <View style={[styles.skeletonLine, { width: "80%", height: 16, marginTop: 8 }]} />
      <View style={[styles.skeletonLine, { width: "65%", height: 12, marginTop: 6 }]} />
      <View style={styles.bikeCardDivider} />
      <View style={styles.bikeFooterRow}>
        <View style={[styles.skeletonLine, { width: 80, height: 14 }]} />
        <View style={[styles.skeletonLine, { width: 92, height: 18 }]} />
      </View>
      <View
        style={[
          styles.skeletonLine,
          { width: "100%", height: 34, marginTop: 12, borderRadius: radii.control },
        ]}
      />
    </View>
  </Card>
);

const STATION_OUTDOOR_IMAGES: Record<number, string> = {
  1: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=700&q=80",
  2: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=700&q=80",
  3: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=700&q=80",
  4: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=700&q=80",
  5: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=80",
  6: "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=700&q=80",
};

export const StationCard: React.FC<{
  station: Station;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  distanceKm?: number;
}> = React.memo(({ station, onPress, style, distanceKm }) => {
  const bikeCount = station._count?.bikes ?? (station.bikes?.length || 0);
  const imageUrl =
    STATION_OUTDOOR_IMAGES[station.id] ||
    getImageUrl(station.image_path || "media/station-park.webp", true);

  const districtLabel = station.address.includes("Quận 1")
    ? "Quận 1"
    : station.address.includes("Quận 4")
      ? "Quận 4"
      : station.address.includes("Quận 7")
        ? "Quận 7"
        : station.address.includes("Gò Vấp")
          ? "Gò Vấp"
          : "TP.HCM";

  return (
    <Card style={[styles.stationCard, style]} onPress={onPress}>
      <View style={styles.stationImageWrapper}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.stationImage}
          resizeMode="cover"
          accessibilityLabel={`Trạm ${station.name}`}
        />
      </View>

      <View style={styles.stationBody}>
        <View style={styles.stationStatusRow}>
          <View style={styles.signatureDot} />
          <Text style={styles.stationStatusText}>
            Mở cửa 05:00 - 22:00 · {districtLabel}
            {distanceKm !== undefined && (
              <Text style={{ color: colors.primary, fontWeight: "600" }}>
                {" "}· Cách bạn {distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1)} km`}
              </Text>
            )}
          </Text>
        </View>

        <Text style={styles.stationName} numberOfLines={1}>
          {station.name}
        </Text>
        <Text style={styles.stationAddress} numberOfLines={2}>
          {station.address}
        </Text>

        <View style={styles.stationMeta}>
          <Ionicons name="bicycle-outline" size={16} color={colors.textSubtle} />
          <Text style={styles.stationMetaText}>
            {bikeCount} xe đang sẵn sàng tại trạm
          </Text>
        </View>

        <Button
          title="Xem trạm và xe"
          variant="secondary"
          size="sm"
          onPress={onPress}
          style={{ marginTop: 12 }}
        />
      </View>
    </Card>
  );
});

export const ErrorBanner: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => {
  return (
    <View style={styles.errorBanner}>
      <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
      <Text style={styles.errorBannerText}>{message}</Text>
      {onRetry && (
        <Button
          title="Thử lại"
          variant="secondary"
          size="sm"
          onPress={onRetry}
          style={{ marginLeft: 8 }}
        />
      )}
    </View>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  actionText?: string;
  onAction?: () => void;
}> = ({
  title,
  description,
  icon = "bicycle-outline",
  actionText,
  onAction,
}) => {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconBox}>
        <Ionicons name={icon} size={32} color={colors.textSubtle} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {description ? (
        <Text style={styles.emptyDescription}>{description}</Text>
      ) : null}
      {actionText && onAction && (
        <Button
          title={actionText}
          variant="primary"
          onPress={onAction}
          style={{ marginTop: 16 }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  buttonBase: {
    borderRadius: radii.control,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    maxWidth: "100%",
  },
  buttonText: {
    fontWeight: "600",
    textAlign: "center",
    flexShrink: 1,
  },
  inputContainer: {
    marginBottom: 16,
    width: "100%",
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.text,
    marginBottom: 6,
  },
  textInput: {
    height: 44,
    borderRadius: radii.control,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.text,
  },
  inputError: {
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
    fontWeight: "500",
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    marginBottom: 12,
    shadowColor: "#181816",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  badge: {
    borderRadius: radii.tag,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontWeight: "500",
  },
  bikeCard: {
    padding: 12,
    borderRadius: radii.card,
    marginBottom: 0,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    flex: 1,
    height: "100%",
    justifyContent: "space-between",
  },
  bikeImageWrapper: {
    width: "100%",
    aspectRatio: 1.5,
    backgroundColor: "#F2F1ED",
    borderRadius: radii.control, // 14 outer - 6/12 padding = 8 inner
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
  },
  bikeImage: {
    width: "100%",
    height: "100%",
  },
  favButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: radii.tag,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  compareChipBtn: {
    position: "absolute",
    top: 8,
    left: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: radii.tag,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  compareChipBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  compareChipText: {
    fontSize: 11,
    fontWeight: "500",
    color: colors.textMuted,
  },
  compareChipTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  skeletonLine: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: 4,
  },
  featureTagsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
    flexWrap: "wrap",
  },
  bikeTypeMeta: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.primary,
  },
  metaDotSep: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  featureInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  featureInlineText: {
    fontSize: 12,
    fontWeight: "400",
    color: colors.textSubtle,
  },
  bikeSpecsLine: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 2,
    fontWeight: "400",
  },
  bikeCardDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 10,
  },
  bikeFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  priceContainer: {
    alignItems: "flex-end",
  },
  subPricePackage: {
    fontSize: 11,
    color: colors.textSubtle,
    marginTop: 2,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  bikeInfo: {
    marginTop: 12,
    paddingHorizontal: 4,
    paddingBottom: 4,
    flex: 1,
    justifyContent: "space-between",
  },
  bikeTopBlock: {
    display: "flex",
    flexDirection: "column",
  },
  bikeBottomBlock: {
    display: "flex",
    flexDirection: "column",
    marginTop: 4,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.text,
  },
  tripsText: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  bikeName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginTop: 2,
  },
  bikeLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 6,
  },
  signatureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primaryDot,
  },
  bikeLocationText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "400",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  priceAmount: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  priceUnit: {
    fontSize: 12,
    color: colors.textSubtle,
    marginLeft: 2,
  },
  stationCard: {
    marginBottom: 12,
    padding: 0,
    overflow: "hidden",
  },
  stationImageWrapper: {
    width: "100%",
    height: 140,
    backgroundColor: colors.surfaceRaised,
  },
  stationImage: {
    width: "100%",
    height: "100%",
  },
  stationBody: {
    padding: 16,
  },
  stationStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  stationStatusText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },
  stationName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  stationAddress: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  stationMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 6,
  },
  stationMetaText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.errorLight,
    borderColor: "rgba(220, 38, 38, 0.2)",
    borderWidth: 1,
    borderRadius: radii.control,
    padding: 12,
    marginVertical: 12,
  },
  errorBannerText: {
    flex: 1,
    color: colors.error,
    fontSize: 13,
    fontWeight: "500",
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: radii.card,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
    marginTop: 16,
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 360,
  },
});
