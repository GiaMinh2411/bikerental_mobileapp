import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Animated,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchAdvice } from "../slices/data";
import { BikeModel } from "../types";
import { colors } from "../theme/config";
import { formatVND, getImageUrl } from "../utils/format";

export interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  mode?: string;
  models?: BikeModel[];
}

const QUICK_PROMPTS = [
  { label: "Xe trợ lực điện", text: "Xe trợ lực điện leo dốc nhẹ nhàng" },
  { label: "Bảng giá thuê xe", text: "Bảng giá thuê xe bao nhiêu một tiếng?" },
  { label: "6 trạm xe TP.HCM", text: "Có những trạm thuê xe nào ở TP.HCM?" },
  { label: "Cách thuê xe", text: "Quy trình thuê xe và nhận xe như thế nào, có cần cọc không?" },
  { label: "Phí trả trễ hạn", text: "Nếu trả xe trễ thì tính phí phạt thế nào?" },
  { label: "Xe đạp đôi 2 người", text: "Thuê xe đạp đôi đi hai người" },
  { label: "Dạo phố cuối tuần", text: "Đi dạo phố, ngắm cảnh cuối tuần" },
  { label: "Học sinh - Sinh viên", text: "Xe đạp tiết kiệm cho học sinh sinh viên đi học đi làm" },
];

interface AiChatBoxProps {
  isOpen?: boolean;
  onClose?: () => void;
  mode?: "floating" | "embedded";
}

export const AiChatBox: React.FC<AiChatBoxProps> = ({
  isOpen = true,
  onClose,
  mode = "floating",
}) => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { token } = useAppSelector((state) => state.session);
  const { stations } = useAppSelector((state) => state.data);

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial-1",
      sender: "bot",
      text: "Chào bạn, mình là Trợ lý AI Bike Rental. Bạn đang tìm xe đạp cho mục đích gì và ngân sách khoảng bao nhiêu?",
      timestamp: "Vừa xong",
    },
  ]);

  const scrollViewRef = useRef<any>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 65,
        friction: 9,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isOpen, slideAnim]);

  const handleSendQuery = async (queryText?: string) => {
    const textToSend = (queryText || inputMessage).trim() || "Đi dạo phố";
    if (isLoading) return;

    setInputMessage("");

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: "Bây giờ",
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      const start = new Date(Date.now() + 15 * 60000);
      const end = new Date(+start + 2 * 3600000);

      // Guess budget from text if numbers present, otherwise default 100000
      let extractedBudget = 100000;
      const budgetMatch = textToSend.match(/(\d+)\s*(k|nghìn|ngàn|000)?/i);
      if (budgetMatch) {
        const num = parseInt(budgetMatch[1], 10);
        if (num < 1000) extractedBudget = num * 1000;
        else extractedBudget = num;
      }

      const defaultStationId =
        stations.length > 0 ? stations[0].id : 6;

      const resultAction = await dispatch(
        fetchAdvice({
          purpose: textToSend,
          budget: extractedBudget,
          station_id: defaultStationId,
          start: start.toISOString(),
          end: end.toISOString(),
        })
      );

      if (fetchAdvice.fulfilled.match(resultAction)) {
        const advice = resultAction.payload;
        const botReplyText =
          advice.reply ||
          advice.explanation ||
          (advice.models && advice.models.length > 0
            ? `Mình đã tìm thấy ${advice.models.length} mẫu xe phù hợp nhất với bạn:`
            : "Rất tiếc hiện chưa có xe nào phù hợp hoàn toàn với tiêu chí này tại trạm. Bạn thử điều chỉnh mức giá hoặc chọn mục đích khác nhé!");

        const botReply: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: botReplyText,
          timestamp: "Bây giờ",
          mode: advice.mode,
          models: advice.models || [],
        };
        setMessages((prev) => [...prev, botReply]);
      } else {
        const botReply: ChatMessage = {
          id: `bot-fallback-${Date.now()}`,
          sender: "bot",
          text:
            "Mình là Trợ lý AI Bike Rental. Bạn có thể hỏi về giá thuê xe (15k-60k/h), 6 trạm trung tâm TP.HCM, quy trình nhận và trả xe hoặc chọn các gợi ý nhanh bên dưới.",
          timestamp: "Bây giờ",
        };
        setMessages((prev) => [...prev, botReply]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: "bot",
          text:
            "Mình là Trợ lý AI Bike Rental. Bạn có thể hỏi về giá thuê xe, 6 trạm trung tâm hoặc chọn các gợi ý nhanh bên dưới.",
          timestamp: "Bây giờ",
        },
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }
  };

  if (!isOpen) return null;

  const isMobile = width < 640;

  return (
    <Animated.View
      style={[
        mode === "floating"
          ? isMobile
            ? styles.mobileFloatingContainer
            : styles.desktopFloatingContainer
          : styles.embeddedContainer,
        {
          transform: [
            {
              scale: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.92, 1],
              }),
            },
          ],
          opacity: slideAnim,
        },
      ]}
    >
      {/* CHAT HEADER */}
      <View style={styles.chatHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.botAvatarBadge}>
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.primary} />
          </View>
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.headerTitle}>Trợ lý AI Bike Rental</Text>
            <View style={styles.statusRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.statusText}>Trực tuyến · Tư vấn xe</Text>
            </View>
          </View>
        </View>

        {onClose && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Đóng khung chat AI"
            onPress={onClose}
            style={styles.closeBtn}
          >
            <Ionicons name="close" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* CHAT MESSAGES BODY */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.messageRow,
              msg.sender === "user" ? styles.userRow : styles.botRow,
            ]}
          >
            {msg.sender === "bot" && (
              <View style={styles.miniBotAvatar}>
                <Ionicons name="bicycle-outline" size={12} color={colors.primary} />
              </View>
            )}

            <View
              style={[
                styles.bubble,
                msg.sender === "user" ? styles.userBubble : styles.botBubble,
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  msg.sender === "user"
                    ? styles.userBubbleText
                    : styles.botBubbleText,
                ]}
              >
                {msg.text}
              </Text>

              {/* MODE BADGE */}
              {msg.mode && (
                <View
                  style={[
                    styles.modeBadge,
                    msg.mode === "Gợi ý AI"
                      ? styles.aiModeBadge
                      : styles.filterModeBadge,
                  ]}
                >
                  <Ionicons
                    name={msg.mode === "Gợi ý AI" ? "chatbubble-outline" : "filter-outline"}
                    size={13}
                    color={
                      msg.mode === "Gợi ý AI" ? colors.primary : colors.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.modeBadgeText,
                      msg.mode === "Gợi ý AI"
                        ? styles.aiModeBadgeText
                        : styles.filterModeBadgeText,
                    ]}
                  >
                    {msg.mode}
                  </Text>
                </View>
              )}

              {/* RECOMMENDED BIKES INSIDE CHAT BUBBLE */}
              {msg.models && msg.models.length > 0 && (
                <View style={styles.bikeCardsInChat}>
                  {msg.models.map((bike) => {
                    const price =
                      bike.matched_rate ||
                      (bike.bikes && bike.bikes.length > 0
                        ? Math.min(...bike.bikes.map((b) => b.price_per_hour))
                        : 20000);
                    const imagePath =
                      bike.images && bike.images.length > 0
                        ? bike.images[0].path
                        : `/media/bike-${bike.id}.webp`;

                    return (
                      <View key={bike.id} style={styles.chatBikeCard}>
                        <Image
                          source={{ uri: getImageUrl(imagePath, true) }}
                          style={styles.chatBikeImage}
                          resizeMode="contain"
                        />
                        <View style={styles.chatBikeInfo}>
                          <Text style={styles.chatBikeName} numberOfLines={1}>
                            {bike.name}
                          </Text>
                          <Text style={styles.chatBikeBrand}>
                            {bike.brand} · {bike.type?.name}
                          </Text>
                          <Text style={styles.chatBikePrice}>
                            {formatVND(price)}/giờ
                          </Text>

                          <View style={styles.chatBikeButtonsRow}>
                            <TouchableOpacity
                              accessibilityRole="button"
                              style={styles.chatDetailBtn}
                              onPress={() => {
                                if (onClose && mode === "floating") onClose();
                                navigation.navigate("ModelDetail", {
                                  id: bike.id,
                                });
                              }}
                            >
                              <Text style={styles.chatDetailBtnText}>
                                Xem chi tiết
                              </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              accessibilityRole="button"
                              style={styles.chatRentBtn}
                              onPress={() => {
                                if (onClose && mode === "floating") onClose();
                                if (!token) {
                                  navigation.navigate("Auth", {
                                    returnTo: "Booking",
                                    modelId: bike.id,
                                    promptMessage:
                                      "Vui lòng đăng nhập hoặc tạo tài khoản để đặt thuê xe.",
                                  });
                                } else {
                                  navigation.navigate("Booking", {
                                    modelId: bike.id,
                                    stationId:
                                      bike.bikes && bike.bikes.length > 0
                                        ? bike.bikes[0].station_id
                                        : 1,
                                  });
                                }
                              }}
                            >
                              <Text style={styles.chatRentBtnText}>
                                Thuê xe
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        ))}

        {isLoading && (
          <View style={[styles.messageRow, styles.botRow]}>
            <View style={styles.miniBotAvatar}>
              <Ionicons name="bicycle-outline" size={12} color={colors.primary} />
            </View>
            <View style={[styles.bubble, styles.botBubble, styles.loadingBubble]}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.loadingText}>Đang tìm mẫu xe phù hợp...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* QUICK SUGGESTION CHIPS */}
      <View style={styles.quickPromptsWrapper}>
        {mode === "embedded" ? (
          <View style={styles.quickPromptsWrapGrid}>
            {QUICK_PROMPTS.map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                accessibilityRole="button"
                style={styles.quickChip}
                onPress={() => handleSendQuery(prompt.text)}
                disabled={isLoading}
              >
                <Text style={styles.quickChipText}>{prompt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickPromptsScroll}
          >
            {QUICK_PROMPTS.map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                accessibilityRole="button"
                style={styles.quickChip}
                onPress={() => handleSendQuery(prompt.text)}
                disabled={isLoading}
              >
                <Text style={styles.quickChipText}>{prompt.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* CHAT INPUT BAR */}
      <View style={styles.inputArea}>
        <TextInput
          value={inputMessage}
          onChangeText={setInputMessage}
          placeholder="Hỏi giá, trạm xe, cách thuê, tìm xe..."
          placeholderTextColor={colors.textSubtle}
          style={styles.textInput}
          onSubmitEditing={() => handleSendQuery()}
          returnKeyType="send"
        />

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Tìm xe phù hợp"
          onPress={() => handleSendQuery()}
          disabled={isLoading}
          style={[
            styles.sendBtn,
            isLoading && styles.sendBtnDisabled,
          ]}
        >
          <Text style={styles.sendBtnText}>
            {isMobile ? "Tìm xe" : "Tìm xe phù hợp"}
          </Text>
          <Ionicons
            name="arrow-forward"
            size={14}
            color={colors.white}
            style={{ marginLeft: 6 }}
          />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  desktopFloatingContainer: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 380,
    height: 540,
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#181816",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
    zIndex: 9999,
    overflow: "hidden",
  },
  mobileFloatingContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "82%",
    backgroundColor: colors.cardBg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#181816",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 14,
    zIndex: 9999,
    overflow: "hidden",
  },
  embeddedContainer: {
    width: "100%",
    height: 480,
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginVertical: 12,
  },
  chatHeader: {
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  botAvatarBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primaryDot,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  messageRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "flex-end",
  },
  userRow: {
    justifyContent: "flex-end",
  },
  botRow: {
    justifyContent: "flex-start",
  },
  miniBotAvatar: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    marginBottom: 4,
  },
  bubble: {
    maxWidth: "84%",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: colors.cardBg,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loadingBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
  },
  loadingText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  bubbleText: {
    fontSize: 13,
    lineHeight: 19,
  },
  userBubbleText: {
    color: colors.white,
    fontWeight: "500",
  },
  botBubbleText: {
    color: colors.text,
  },
  modeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  aiModeBadge: {
    backgroundColor: colors.primaryLight,
  },
  filterModeBadge: {
    backgroundColor: colors.surfaceRaised,
  },
  modeBadgeText: {
    fontSize: 11,
    fontWeight: "500",
  },
  aiModeBadgeText: {
    color: colors.primary,
  },
  filterModeBadgeText: {
    color: colors.textMuted,
  },
  bikeCardsInChat: {
    marginTop: 10,
    gap: 8,
  },
  chatBikeCard: {
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
  },
  chatBikeImage: {
    width: "100%",
    height: 96,
    borderRadius: 6,
    backgroundColor: colors.cardBg,
    marginBottom: 8,
  },
  chatBikeInfo: {},
  chatBikeName: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  chatBikeBrand: {
    fontSize: 11,
    color: colors.textSubtle,
    marginTop: 2,
  },
  chatBikePrice: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
    marginTop: 4,
  },
  chatBikeButtonsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  chatDetailBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
    alignItems: "center",
  },
  chatDetailBtnText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.text,
  },
  chatRentBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.primary,
    alignItems: "center",
  },
  chatRentBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  quickPromptsWrapper: {
    backgroundColor: colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingVertical: 8,
  },
  quickPromptsScroll: {
    paddingHorizontal: 12,
    gap: 8,
  },
  quickPromptsWrapGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 8,
  },
  quickChip: {
    backgroundColor: colors.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },
  inputArea: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
  },
  textInput: {
    flex: 1,
    height: 40,
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendBtn: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  sendBtnDisabled: {
    backgroundColor: colors.textSubtle,
  },
});
