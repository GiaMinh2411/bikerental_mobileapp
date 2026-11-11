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
}> = ({ model, onPress, isFavorite = false, onToggleFavorite, style }) => {
  const minPrice =
    model.matched_rate !== undefined
      ? model.matched_rate
      : model.bikes && model.bikes.length > 0
        ? Math.min(...model.bikes.map((b) => b.price_per_hour))
        : 20000;

  const imagePath =
    model.images && model.images.length > 0
      ? model.images[0].path
      : `/media/bike-${model.id}.webp`;

  return (
    <Card style={[styles.bikeCard, style]}>
      <View style={styles.bikeImageWrapper}>
        <Image
          source={{ uri: getImageUrl(imagePath) }}
          style={styles.bikeImage}
          resizeMode="contain"
        />
        {onToggleFavorite && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Yêu thích ${model.name}`}
            style={styles.favButton}
            onPress={onToggleFavorite}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={22}
              color={isFavorite ? colors.error : colors.textSubtle}
            />
          </TouchableOpacity>
        )}
        <View style={styles.typeTag}>
          <Text style={styles.typeTagText}>
            {model.type?.name || "Xe đạp"}
          </Text>
        </View>
      </View>

      <View style={styles.bikeInfo}>
        <Text style={styles.bikeBrand}>{model.brand}</Text>
        <Text style={styles.bikeName} numberOfLines={1}>
          {model.name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.priceAmount}>{formatVND(minPrice)}</Text>
          <Text style={styles.priceUnit}>/giờ</Text>
        </View>

        <Button
          title={`Xem xe ${model.name}`}
          accessibilityLabel={`Xem xe ${model.name}`}
          variant="secondary"
          size="sm"
          onPress={onPress}
          style={{ marginTop: 10 }}
        />
      </View>
    </Card>
  );
};

export const StationCard: React.FC<{
  station: Station;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}> = ({ station, onPress, style }) => {
  const bikeCount = station._count?.bikes ?? (station.bikes?.length || 0);

  return (
    <Card style={[styles.stationCard, style]} onPress={onPress}>
      <View style={styles.stationRow}>
        <View style={styles.stationIconWrapper}>
          <Ionicons name="location-sharp" size={26} color={colors.primary} />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.stationName}>{station.name}</Text>
          <Text style={styles.stationAddress} numberOfLines={2}>
            {station.address}
          </Text>
          <View style={styles.stationMeta}>
            <Ionicons name="bicycle" size={16} color={colors.primary} />
            <Text style={styles.stationMetaText}>
              {bikeCount} xe đang sẵn sàng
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
    </Card>
  );
};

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
    borderRadius: 12,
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
  },
  inputContainer: {
    marginBottom: 16,
    width: "100%",
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 6,
  },
  textInput: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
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
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 14,
  },
  badge: {
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontWeight: "700",
  },
  bikeCard: {
    padding: 12,
    marginBottom: 16,
  },
  bikeImageWrapper: {
    width: "100%",
    aspectRatio: 1.4,
    backgroundColor: colors.borderLight,
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  bikeImage: {
    width: "90%",
    height: "90%",
  },
  favButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  typeTag: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(22, 77, 60, 0.85)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeTagText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  bikeInfo: {
    marginTop: 10,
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
