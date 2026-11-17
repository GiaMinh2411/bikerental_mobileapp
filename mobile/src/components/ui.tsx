<<<<<<< HEAD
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
import { colors } from "../theme/config";
import { formatVND, getImageUrl } from "../utils/format";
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
    if (disabled) return colors.border;
    if (variant === "primary") return pressed ? colors.primaryHover : colors.primary;
    if (variant === "secondary") return pressed ? colors.primaryLight : colors.primaryLighter;
    if (variant === "danger") return pressed ? "#882320" : colors.error;
    if (variant === "outline" || variant === "ghost") return "transparent";
    return colors.primary;
  };

  const getTextColor = () => {
    if (disabled) return colors.textSubtle;
    if (variant === "primary" || variant === "danger") return colors.white;
    if (variant === "secondary" || variant === "outline" || variant === "ghost") return colors.primary;
    return colors.white;
  };

  const getBorderColor = () => {
    if (disabled) return colors.border;
    if (variant === "outline") return colors.primary;
    return "transparent";
  };

  const minHeight = size === "sm" ? 38 : size === "lg" ? 54 : 48;
  const paddingHorizontal = size === "sm" ? 14 : size === "lg" ? 24 : 18;
  const fontSize = size === "sm" ? 14 : size === "lg" ? 17 : 15;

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
          minHeight,
          paddingHorizontal,
          backgroundColor: getBackgroundColor(pressed),
          borderColor: getBorderColor(),
          borderWidth: variant === "outline" ? 1.5 : 0,
          transform: [{ scale: pressed && !disabled && !loading ? 0.985 : 1 }],
          opacity: disabled ? 0.7 : 1,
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
              size={fontSize + 2}
              color={getTextColor()}
              style={{ marginRight: 8 }}
            />
          )}
          <Text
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
              size={fontSize + 2}
              color={getTextColor()}
              style={{ marginLeft: 8 }}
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
            minHeight: multiline ? 80 : 48,
            backgroundColor: editable ? colors.white : colors.borderLight,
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
}> = ({ label, color = colors.primary, bg = colors.primaryLight, size = "md" }) => {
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
    bg = "#F3F4F6";
    color = colors.textSubtle;
  }

  return <Badge label={label} bg={bg} color={color} />;
};

export const BikeCard: React.FC<{
  model: BikeModel;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  style?: StyleProp<ViewStyle>;
}> = React.memo(({ model, onPress, isFavorite = false, onToggleFavorite, style }) => {
  const minPrice =
    model.matched_rate !== undefined
      ? model.matched_rate
      : model.bikes && model.bikes.length > 0
        ? Math.min(...model.bikes.map((b) => b.price_per_hour))
        : 20000;

  const originalPrice = Math.round(minPrice * 1.2);
  const package4hPrice = Math.round(minPrice * 4 * 0.85);

  const imagePath =
    model.images && model.images.length > 0
      ? model.images[0].path
      : `/media/bike-${model.id}.webp`;

  const stationName =
    model.bikes && model.bikes.length > 0 && model.bikes[0].station
      ? model.bikes[0].station.name
      : "Trạm Trung tâm";

  const isElectric =
    model.type_id === 6 ||
    /điện|trợ lực/i.test(model.type?.name || "") ||
    /e-bike/i.test(model.name);

  const isTandem =
    model.type_id === 8 || /đôi|tandem/i.test(model.type?.name || "");

  const isKids =
    model.type_id === 7 || /trẻ|bé|kid/i.test(model.type?.name || "");

  const isFolding =
    model.type_id === 5 || /gấp/i.test(model.type?.name || "");

  const activeBikesCount =
    model.bikes?.filter((b) => b.status === "ACTIVE").length || 2;

  // Domain-specific feature tag
  let featureTag = "🧺 Có giỏ xe";
  if (isElectric) featureTag = "⚡ Pin 40-60km";
  else if (isFolding) featureTag = "🚲 Gấp gọn 10s";
  else if (isTandem) featureTag = "👫 2 Người lái";
  else if (isKids) featureTag = "👶 Bánh phụ an toàn";
  else if (model.type_id === 2 || model.type_id === 3) featureTag = "🎛️ Đề Shimano";

  const tripCount = 20 + ((model.id * 7) % 35);

  return (
    <Card style={[styles.bikeCard, style]}>
      {/* IMAGE CONTAINER WITH MIOTO STYLE OVERLAYS */}
      <View style={styles.bikeImageWrapper}>
        <Image
          source={{ uri: getImageUrl(imagePath, true) }}
          style={styles.bikeImage}
          resizeMode="contain"
        />

        {/* TOP-LEFT TYPE BADGE */}
        <View
          style={[
            styles.typeTag,
            isElectric ? styles.typeTagElectric : styles.typeTagManual,
          ]}
        >
          <Ionicons
            name={isElectric ? "flash" : "bicycle"}
            size={11}
            color={colors.white}
            style={{ marginRight: 3 }}
          />
          <Text style={styles.typeTagText}>
            {isElectric ? "Xe trợ lực điện" : model.type?.name || "Xe tự đạp"}
          </Text>
        </View>

        {/* TOP-RIGHT FAVORITE BUTTON */}
        {onToggleFavorite && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Yêu thích ${model.name}`}
            style={styles.favButton}
            onPress={onToggleFavorite}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={18}
              color={isFavorite ? colors.error : "#4A5568"}
            />
          </TouchableOpacity>
        )}

        {/* BOTTOM-LEFT STATION READY BADGE */}
        <View style={styles.readyBadge}>
          <Ionicons name="shield-checkmark" size={10} color="#008E44" />
          <Text style={styles.readyBadgeText}>Sẵn sàng tại trạm</Text>
        </View>

        {/* BOTTOM-RIGHT PROMO PILL */}
        <View style={styles.promoTag}>
          <Text style={styles.promoTagText}>Giảm 15% · Chuyến đầu</Text>
        </View>
      </View>

      {/* BIKE DETAILS BODY */}
      <View style={styles.bikeInfo}>
        <View style={styles.bikeTopBlock}>
          {/* SPEC & FEATURE TAGS ROW */}
          <View style={styles.featureTagsRow}>
            <View style={styles.featureTagGreen}>
              <Ionicons name="checkmark-circle" size={12} color="#00A550" />
              <Text style={styles.featureTagGreenText}>Miễn cọc tiền mặt</Text>
            </View>
            <View style={styles.featureTagMuted}>
              <Text style={styles.featureTagMutedText}>{featureTag}</Text>
            </View>
          </View>

          {/* BIKE NAME */}
          <Text style={styles.bikeName} numberOfLines={1}>
            {model.name.toUpperCase()}
          </Text>

          {/* BIKE SPECS LINE */}
          <Text style={styles.bikeSpecsLine} numberOfLines={1}>
            {model.brand} · {model.type?.name} · Khung nhôm AluxX · Khóa QR
          </Text>

          {/* LOCATION WITH REAL BIKES COUNT */}
          <View style={styles.bikeLocationRow}>
            <Ionicons name="location" size={12} color={colors.primary} />
            <Text style={styles.bikeLocationText} numberOfLines={1}>
              {stationName} <Text style={{ color: colors.primary, fontWeight: "700" }}>· Còn {activeBikesCount} xe</Text>
            </Text>
          </View>
        </View>

        <View style={styles.bikeBottomBlock}>
          {/* DIVIDER */}
          <View style={styles.bikeCardDivider} />

          {/* RATING & PRICING ROW */}
          <View style={styles.bikeFooterRow}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color="#F59E0B" />
              <Text style={styles.ratingText}>5.0</Text>
              <Text style={styles.tripsText}>· {tripCount} chuyến</Text>
            </View>

            <View style={styles.priceContainer}>
              <Text style={styles.priceStrikethrough}>
                {formatVND(originalPrice)}
              </Text>
              <View style={styles.priceRow}>
                <Text style={styles.priceAmount}>{formatVND(minPrice)}</Text>
                <Text style={styles.priceUnit}>/giờ</Text>
              </View>
              <Text style={styles.subPricePackage}>
                ⏱️ {formatVND(package4hPrice)} gói 4 giờ
              </Text>
            </View>
          </View>

          {/* CTA BUTTON */}
          <Button
            title={`Xem xe ${model.name}`}
            accessibilityLabel={`Xem xe ${model.name}`}
            variant="secondary"
            size="sm"
            onPress={onPress}
            style={{ marginTop: 10 }}
          />
        </View>
      </View>
    </Card>
  );
});

const STATION_IMAGES: Record<number, string> = {
  1: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=600&q=80",
  2: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=600&q=80",
  3: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80",
  4: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=600&q=80",
  5: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
  6: "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=600&q=80",
};

export const StationCard: React.FC<{
  station: Station;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}> = React.memo(({ station, onPress, style }) => {
  const bikeCount = station._count?.bikes ?? (station.bikes?.length || 0);
  const imageUrl =
    STATION_IMAGES[station.id] ||
    "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80";

  return (
    <Card style={[styles.stationCard, style]} onPress={onPress}>
      {/* STATION LANDMARK PHOTO */}
      <View style={styles.stationImageWrapper}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.stationImage}
          resizeMode="cover"
        />
        <View style={styles.stationImageOverlay}>
          <View style={styles.stationDistrictBadge}>
            <Ionicons name="location" size={11} color={colors.white} />
            <Text style={styles.stationDistrictBadgeText}>
              {station.address.includes("Quận 1")
                ? "Quận 1"
                : station.address.includes("Quận 4")
                ? "Quận 4"
                : station.address.includes("Quận 7")
                ? "Quận 7"
                : station.address.includes("Gò Vấp")
                ? "Gò Vấp"
                : "TP.HCM"}
            </Text>
          </View>

          <View style={styles.stationStatusBadge}>
            <View style={styles.liveGreenDot} />
            <Text style={styles.stationStatusBadgeText}>Mở cửa 05:00 - 22:00</Text>
          </View>
        </View>
      </View>

      <View style={{ padding: 12 }}>
        <View style={styles.stationRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.stationName} numberOfLines={1}>
              {station.name}
            </Text>
            <Text style={styles.stationAddress} numberOfLines={2}>
              {station.address}
            </Text>
            <View style={styles.stationMeta}>
              <Ionicons name="bicycle" size={14} color={colors.primary} />
              <Text style={styles.stationMetaText}>
                {bikeCount} xe đang sẵn sàng tại trạm
              </Text>
            </View>
          </View>
        </View>

        <Button
          title="Xem trạm và xe"
          variant="outline"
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
      <Ionicons name="alert-circle" size={22} color={colors.error} />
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
      <Ionicons name={icon} size={64} color={colors.textSubtle} />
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
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 0.2,
  },
  inputContainer: {
    marginBottom: 16,
    width: "100%",
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  textInput: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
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
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E8EDE9",
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  badge: {
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontWeight: "700",
  },
  bikeCard: {
    padding: 14,
    borderRadius: 20,
    marginBottom: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E8EDE9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    flex: 1,
    height: "100%",
    justifyContent: "space-between",
  },
  bikeImageWrapper: {
    width: "100%",
    aspectRatio: 1.5,
    backgroundColor: "#F7FAF8",
    borderRadius: 14,
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    padding: 6,
  },
  bikeImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  favButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 6,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  typeTag: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  typeTagElectric: {
    backgroundColor: "#0F172A",
  },
  typeTagManual: {
    backgroundColor: "rgba(0, 165, 80, 0.95)",
  },
  typeTagText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  readyBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  readyBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#008E44",
    marginLeft: 3,
  },
  promoTag: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "#EA580C",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  promoTagText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "800",
  },
  featureTagsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
    minHeight: 26,
    flexWrap: "wrap",
  },
  featureTagGreen: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F7EE",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  featureTagGreenText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#00A550",
    marginLeft: 3,
  },
  featureTagMuted: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  featureTagMutedText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
  },
  bikeSpecsLine: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: "500",
  },
  bikeCardDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 8,
  },
  bikeFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceContainer: {
    alignItems: "flex-end",
  },
  priceStrikethrough: {
    fontSize: 11,
    color: colors.textSubtle,
    textDecorationLine: "line-through",
  },
  subPricePackage: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
    fontWeight: "600",
  },
  bikeInfo: {
    marginTop: 10,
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
    marginTop: 8,
  },
  bikeMetaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
  tripsText: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  bikeBrand: {
    fontSize: 12,
    color: colors.textSubtle,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  bikeName: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginTop: 2,
  },
  bikeLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },
  bikeLocationText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "500",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 6,
  },
  priceAmount: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.primary,
  },
  priceUnit: {
    fontSize: 13,
    color: colors.textMuted,
    marginLeft: 4,
  },
  stationCard: {
    marginBottom: 14,
    padding: 0,
    overflow: "hidden",
  },
  stationImageWrapper: {
    width: "100%",
    height: 120,
    backgroundColor: "#E2E8F0",
    position: "relative",
  },
  stationImage: {
    width: "100%",
    height: "100%",
  },
  stationImageOverlay: {
    position: "absolute",
    top: 8,
    left: 8,
    right: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stationDistrictBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 3,
  },
  stationDistrictBadgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  stationStatusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  liveGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
  },
  stationStatusBadgeText: {
    color: "#0F172A",
    fontSize: 10,
    fontWeight: "700",
  },
  stationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  stationIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  stationName: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  stationAddress: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  stationMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  stationMetaText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
    marginLeft: 4,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.errorLight,
    borderColor: colors.error,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginVertical: 12,
  },
  errorBannerText: {
    flex: 1,
    color: colors.error,
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginTop: 14,
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 20,
  },
});
=======
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  AccessibilityInfo,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
  Modal,
} from "react-native";
import { Text, YStack, XStack } from "tamagui";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors as c } from "../theme/config";
import { media } from "../services/api";
import { Model } from "../types";
export const money = (n: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    n,
  );
export const date = (v: string) =>
  new Date(v).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
export function Page({
  children,
  narrow = false,
}: {
  children: React.ReactNode;
  narrow?: boolean;
}) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.ground }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 24, paddingBottom: 48 }}
      >
        <YStack
          width="100%"
          maxWidth={narrow ? 680 : 1120}
          alignSelf="center"
          gap={20}
        >
          {children}
        </YStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export function Heading({
  children,
  small = false,
}: {
  children: React.ReactNode;
  small?: boolean;
}) {
  const { width } = useWindowDimensions();
  return (
    <Text
      role="heading"
      color={c.ink}
      fontSize={small ? 22 : width < 640 ? 30 : 36}
      fontWeight="800"
      lineHeight={
        Platform.OS === "web" ? 1.2 : small ? 29 : width < 640 ? 38 : 44
      }
    >
      {children}
    </Text>
  );
}
export function Body({
  children,
  error = false,
}: {
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <Text
      color={error ? c.error : c.muted}
      fontSize={16}
      lineHeight={Platform.OS === "web" ? 1.5 : 24}
    >
      {children}
    </Text>
  );
}
export function Panel({
  children,
  form = false,
}: {
  children: React.ReactNode;
  form?: boolean;
}) {
  return (
    <YStack
      padding={20}
      gap={16}
      backgroundColor="white"
      borderWidth={1}
      borderColor={c.line}
      borderRadius={16}
      maxWidth={form ? 680 : undefined}
      width={form ? "100%" : undefined}
      alignSelf={form ? "center" : undefined}
    >
      {children}
    </YStack>
  );
}
export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 48,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: secondary ? c.line : c.forest,
        backgroundColor: secondary ? c.white : c.forest,
        opacity: disabled ? 0.45 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <Text
        fontSize={16}
        fontWeight="700"
        color={secondary ? c.forest : "white"}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Field({
  label,
  value,
  onChangeText,
  secure = false,
  error,
  keyboardType = "default",
}: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  secure?: boolean;
  error?: string;
  keyboardType?: "default" | "email-address" | "numeric";
}) {
  return (
    <YStack gap={6}>
      <Text color={c.ink} fontSize={15} fontWeight="600">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secure}
        keyboardType={keyboardType}
        autoCapitalize="none"
        style={{
          minHeight: 48,
          borderWidth: 1,
          borderColor: error ? c.error : c.line,
          backgroundColor: "white",
          borderRadius: 10,
          padding: 12,
          fontSize: 16,
          color: c.ink,
        }}
      />
      {!!error && <Body error>{error}</Body>}
    </YStack>
  );
}
export function Chips({
  items,
  value,
  onChange,
}: {
  items: { id: number | string; name: string }[];
  value: number | string;
  onChange: (id: any) => void;
}) {
  return (
    <XStack flexWrap="wrap" gap={8}>
      {items.map((i) => (
        <Pressable
          key={i.id}
          accessibilityRole="button"
          accessibilityState={{ selected: value === i.id }}
          onPress={() => onChange(i.id)}
          style={{
            minHeight: 44,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: value === i.id ? c.forest : c.line,
            backgroundColor: value === i.id ? c.forest : "white",
          }}
        >
          <Text color={value === i.id ? "white" : c.ink}>{i.name}</Text>
        </Pressable>
      ))}
    </XStack>
  );
}
export function Photo({
  path,
  alt,
  large = false,
}: {
  path?: string;
  alt: string;
  large?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [path]);
  return (
    <Image
      accessibilityLabel={alt}
      source={failed ? require("../../assets/icon.png") : { uri: media(path) }}
      onError={() => setFailed(true)}
      resizeMode="contain"
      style={{
        width: "100%",
        aspectRatio: large ? 1.5 : 1.4,
        maxHeight: large ? 380 : 420,
        backgroundColor: "#F0F2ED",
        borderRadius: 12,
      }}
    />
  );
}
export function BikeCard({
  model,
  onPress,
}: {
  model: Model;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Xem xe ${model.name}`}
      onPress={onPress}
      style={({ pressed }) => ({
        borderRadius: 16,
        backgroundColor: "white",
        borderWidth: 1,
        borderColor: c.line,
        overflow: "hidden",
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Photo
        path={model.images[0]?.path.replace(".webp", "-thumb.webp")}
        alt={model.name}
      />
      <YStack padding={16} gap={8}>
        <Text color={c.muted} fontSize={13}>
          {model.type.name}
        </Text>
        <Text color={c.ink} fontSize={19} fontWeight="700">
          {model.name}
        </Text>
        <Text color={c.forest} fontSize={18} fontWeight="800">
          {money(
            model.matched_rate ??
              Math.min(...model.bikes.map((b) => b.price_per_hour)),
          )}{" "}
          / giờ
        </Text>
        <XStack gap={6} alignItems="center">
          <Ionicons name="location-outline" size={15} color={c.muted} />
          <Text color={c.muted} fontSize={13}>
            {model.bikes[0]?.station.name ?? "Chọn trạm khi đặt"}
          </Text>
        </XStack>
        {!!model.review_count && (
          <XStack gap={6} alignItems="center">
            <Ionicons name="star" size={14} color="#916014" />
            <Text color={c.muted} fontSize={13}>
              {model.rating_average?.toFixed(1)} · {model.review_count} đánh giá
              {model.demo_review_count
                ? ` · ${model.demo_review_count} demo`
                : ""}
            </Text>
          </XStack>
        )}
      </YStack>
    </Pressable>
  );
}
export function SelectField({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { id: number | string; name: string }[];
  value: number | string;
  onChange: (v: any) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <YStack gap={8}>
      <Text fontSize={14} color={c.ink} fontWeight="600">
        {label}
      </Text>
      <Button
        title={items.find((i) => i.id === value)?.name ?? "Chọn một mục"}
        secondary
        onPress={() => setOpen(true)}
      />
      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={() => setOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(15,35,25,.35)",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 600,
              maxHeight: "80%",
              alignSelf: "center",
              backgroundColor: c.ground,
              borderRadius: 20,
              padding: 20,
            }}
          >
            <ScrollView keyboardShouldPersistTaps="handled">
              <YStack gap={10}>
                <Heading small>{label}</Heading>
                {items.map((i) => (
                  <Button
                    key={i.id}
                    title={i.name}
                    secondary={value !== i.id}
                    onPress={() => {
                      onChange(i.id);
                      setOpen(false);
                    }}
                  />
                ))}
              </YStack>
            </ScrollView>
            <View style={{ paddingTop: 16 }}>
              <Button
                title="Đóng lựa chọn"
                secondary
                onPress={() => setOpen(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </YStack>
  );
}
export function BikeGrid({
  models,
  onSelect,
}: {
  models: Model[];
  onSelect: (m: Model) => void;
}) {
  const { width } = useWindowDimensions();
  const columns = width >= 1000 ? 3 : width >= 640 ? 2 : 1;
  return (
    <XStack flexWrap="wrap" gap={16}>
      {models.map((m) => (
        <View
          key={m.id}
          style={{
            width: columns === 1 ? "100%" : columns === 2 ? "48.5%" : "32%",
          }}
        >
          <BikeCard model={m} onPress={() => onSelect(m)} />
        </View>
      ))}
    </XStack>
  );
}
export function Entrance({ children }: { children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!reduced) {
        opacity.setValue(0.6);
        animation = Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        });
        animation.start();
      }
    });
    return () => animation?.stop();
  }, [opacity]);
  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
