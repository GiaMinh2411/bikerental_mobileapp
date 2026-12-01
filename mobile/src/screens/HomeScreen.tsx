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
  Image,
  Modal,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import {
  fetchModels,
  fetchStations,
  fetchTypes,
  toggleFavorite,
  setSearchContext,
} from "../slices/data";
import {
  Button,
  BikeCard,
  BikeCardSkeleton,
  StationCard,
  Card,
} from "../components/ui";
import { AiChatBox } from "../components/AiChatBox";
import { colors, radii, fonts } from "../theme/config";
import { getImageUrl } from "../utils/format";

const HERO_SCENE = require("../../assets/hero-scene.jpg");
const PARTNER_BG = getImageUrl("/media/hero-banner.webp");

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { models, stations, types, favorites } = useAppSelector(
    (state) => state.data
  );
  const { token, user } = useAppSelector((state) => state.session);

  const [activeRentalTab, setActiveRentalTab] = useState<"self" | "electric">(
    "self"
  );
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [selectedStationIndex, setSelectedStationIndex] = useState(-1);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Location & Preference Modal
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [isStationPickerDropdownOpen, setIsStationPickerDropdownOpen] = useState(false);

  const [selectedDemand, setSelectedDemand] = useState<string | null>(null);
  const [selectedTrend, setSelectedTrend] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);

  // Time Modal
  const [timeRentalMode, setTimeRentalMode] = useState<"day" | "hour">("day");
  const [calStartMonth, setCalStartMonth] = useState<number>(11);
  const [calStartDay, setCalStartDay] = useState<number>(17);
  const [calEndMonth, setCalEndMonth] = useState<number>(11);
  const [calEndDay, setCalEndDay] = useState<number>(18);
  const [mobileViewMonth, setMobileViewMonth] = useState<number>(11);
  const [pickupHour, setPickupHour] = useState<string>("21:00");
  const [returnHour, setReturnHour] = useState<string>("20:00");
  const [isPickupHourDropdownOpen, setIsPickupHourDropdownOpen] = useState(false);
  const [isReturnHourDropdownOpen, setIsReturnHourDropdownOpen] = useState(false);
  const [rentalTimeDisplay, setRentalTimeDisplay] = useState<string>(
    "21:00 17/11 - 20:00 18/11 (1 ngày)"
  );

  const fadeAnim = useRef(
    new Animated.Value(Platform.OS === "web" ? 1 : 0)
  ).current;

  useEffect(() => {
    if (types.length === 0) dispatch(fetchTypes());
    if (models.length === 0) dispatch(fetchModels());
    if (stations.length === 0) dispatch(fetchStations());

    if (Platform.OS !== "web") {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    }
  }, [dispatch, types.length, models.length, stations.length]);

  const isDesktop = width >= 900;
  const isTablet = width >= 768;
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

  const displayedHomeModels = models.filter((m) => {
    if (activeRentalTab === "electric") return m.type_id === 6;
    return m.type_id !== 6;
  });

  const currentStationName =
    selectedStationIndex === -1 || stations.length === 0
      ? "TP. Hồ Chí Minh (Tất cả trạm)"
      : stations[selectedStationIndex % stations.length]?.name;

  const getDayOfWeekName = (month: number, day: number) => {
    const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const offset = month === 11 ? 6 : 1;
    return weekdays[(offset + (day - 1)) % 7];
  };

  const getDurationText = () => {
    if (timeRentalMode === "day") {
      const diffDays =
        calEndMonth === calStartMonth
          ? Math.max(1, calEndDay - calStartDay)
          : 30 - calStartDay + calEndDay;
      return `${diffDays} ngày`;
    }
    const pickH = parseInt(pickupHour.split(":")[0], 10);
    const retH = parseInt(returnHour.split(":")[0], 10);
    const diffHours = Math.max(
      1,
      retH >= pickH ? retH - pickH : 24 - pickH + retH
    );
    return `${diffHours} giờ`;
  };

  const getSummaryText = () => {
    const startWd = getDayOfWeekName(calStartMonth, calStartDay);
    const endWd = getDayOfWeekName(calEndMonth, calEndDay);
    if (timeRentalMode === "day") {
      return `${pickupHour} ${startWd}, ${calStartDay}/${calStartMonth} - ${returnHour} ${endWd}, ${calEndDay}/${calEndMonth}`;
    }
    return `${pickupHour} - ${returnHour} ${startWd}, ${calStartDay}/${calStartMonth}`;
  };

  const handleDayClick = (month: number, day: number) => {
    const clickedVal = month * 100 + day;
    const startVal = calStartMonth * 100 + calStartDay;
    if (timeRentalMode === "day") {
      if (clickedVal <= startVal) {
        setCalStartMonth(month);
        setCalStartDay(day);
        if (month === 11 && day === 30) {
          setCalEndMonth(12);
          setCalEndDay(1);
        } else {
          setCalEndMonth(month);
          setCalEndDay(day + 1);
        }
      } else {
        setCalEndMonth(month);
        setCalEndDay(day);
      }
    } else {
      setCalStartMonth(month);
      setCalStartDay(day);
      setCalEndMonth(month);
      setCalEndDay(day);
    }
  };

  const syncSearchContext = (timeTextOverride?: string) => {
    const stationId =
      selectedStationIndex >= 0 && stations.length > 0
        ? stations[selectedStationIndex % stations.length]?.id
        : undefined;
    const durationHours =
      timeRentalMode === "day"
        ? Math.max(
            1,
            calEndMonth === calStartMonth
              ? calEndDay - calStartDay
              : 30 - calStartDay + calEndDay
          ) * 24
        : Math.max(
            1,
            (() => {
              const p = parseInt(pickupHour.split(":")[0], 10);
              const r = parseInt(returnHour.split(":")[0], 10);
              return r >= p ? r - p : 24 - p + r;
            })()
          );
    dispatch(
      setSearchContext({
        stationId,
        durationHours: Math.min(24, durationHours),
        timeLabel: timeTextOverride || rentalTimeDisplay,
      })
    );
  };

  const handleApplyLocationSearch = () => {
    setIsLocationModalOpen(false);
    syncSearchContext();
    let typeId: number | undefined;
    if (selectedDemand === "ghế trẻ em") typeId = 7;
    else if (selectedDemand === "thể thao") typeId = 3;
    else if (selectedDemand === "địa hình") typeId = 2;
    else if (selectedDemand === "cặp đôi") typeId = 8;
    else if (selectedDemand === "cắm trại") typeId = 4;
    else if (selectedDemand === "dạo phố" || selectedDemand === "công việc")
      typeId = 1;

    if (selectedTrend === "xe điện") typeId = 6;
    else if (selectedTrend === "xe hybrid" || selectedTrend === "xe thể thao")
      typeId = 3;

    navigation.navigate("ModelsTab", {
      category:
        selectedTrend === "xe điện" || activeRentalTab === "electric"
          ? "electric"
          : "self",
      selectedType: typeId || (activeRentalTab === "electric" ? 6 : undefined),
      selectedStation:
        selectedStationIndex >= 0 && stations.length > 0
          ? stations[selectedStationIndex % stations.length]?.id
          : undefined,
    });
  };

  const handleApplyTimeSelection = () => {
    setIsTimeModalOpen(false);
    const nextLabel =
      timeRentalMode === "day"
        ? `${pickupHour} ${calStartDay}/${calStartMonth} - ${returnHour} ${calEndDay}/${calEndMonth} (${getDurationText()})`
        : `Hôm nay: ${pickupHour} - ${returnHour} (${getDurationText()})`;
    setRentalTimeDisplay(nextLabel);
    syncSearchContext(nextLabel);
  };

  const PROMOTIONS = [
    {
      id: 1,
      tag: "Thành viên mới",
      title: "Giảm 20% chuyến đầu",
      desc: "Nhập mã XANH20 khi đặt xe mô phỏng",
      code: "XANH20",
      expiry: "HSD: 31/12/2026",
      bg: "https://images.unsplash.com/photo-1471506480208-91b3a4cc78be?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 2,
      tag: "Cuối tuần",
      title: "Thuê 3 giờ tặng 1 giờ",
      desc: "Áp dụng tại các trạm Quận 1 và Quận 7",
      code: "WEEKEND4H",
      expiry: "Chủ nhật hằng tuần",
      bg: "https://images.unsplash.com/photo-1474962558142-9ca83af74bb7?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 3,
      tag: "Học sinh · Sinh viên",
      title: "Ưu đãi xe phố và xe gấp",
      desc: "Đồng giá từ 15.000 đ/giờ",
      code: "STUDENT30",
      expiry: "HSD: 30/11/2026",
      bg: "https://images.unsplash.com/photo-1529651737248-dad5e287768e?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 4,
      tag: "Trợ lực điện",
      title: "Giảm 15% dòng E-Bike",
      desc: "Pin 60 km đi qua cầu Thủ Thiêm và Ba Son",
      code: "EBIKE15",
      expiry: "Áp dụng hôm nay",
      bg: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80",
    },
  ];

  const BIKE_CATEGORIES = [
    {
      id: 1,
      name: "Xe thành phố",
      sub: "City Bike",
      price: "Từ 15.000 đ/h",
      tag: "Giỏ xe · Dạo phố",
      typeId: 1,
      category: "self",
      image:
        "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 6,
      name: "Xe trợ lực điện",
      sub: "E-Bike",
      price: "Từ 50.000 đ/h",
      tag: "Pin 60 km · Trợ lực",
      typeId: 6,
      category: "electric",
      image:
        "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 2,
      name: "Xe địa hình (MTB)",
      sub: "Mountain Bike",
      price: "Từ 35.000 đ/h",
      tag: "Phuộc nhún · Bám đường",
      typeId: 2,
      category: "self",
      image:
        "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 3,
      name: "Xe đường trường",
      sub: "Road Bike",
      price: "Từ 40.000 đ/h",
      tag: "Khung nhẹ · Tốc độ",
      typeId: 3,
      category: "self",
      image:
        "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 5,
      name: "Xe đạp gấp",
      sub: "Folding Bike",
      price: "Từ 20.000 đ/h",
      tag: "Gấp gọn · Mang theo",
      typeId: 5,
      category: "self",
      image:
        "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 8,
      name: "Xe đạp đôi",
      sub: "Tandem Bike",
      price: "Từ 35.000 đ/h",
      tag: "2 chỗ · Đi cùng nhau",
      typeId: 8,
      category: "self",
      image:
        "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=500&q=80",
    },
  ];

  const CYCLING_ARTICLES = [
    {
      id: 1,
      title: "5 cung đường đạp xe đón bình minh và hoàng hôn tại TP.HCM",
      time: "5 phút đọc",
      date: "16/11/2026",
      tag: "Cung đường",
      image:
        "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
      desc: "Từ tuyến ven sông Bến Bạch Đằng, Cầu Ba Son đến đại lộ cây xanh Phú Mỹ Hưng.",
    },
    {
      id: 2,
      title: "Lưu ý khi đạp xe buổi tối dọc bờ sông Sài Gòn",
      time: "4 phút đọc",
      date: "14/11/2026",
      tag: "Kinh nghiệm",
      image:
        "https://images.unsplash.com/photo-1508873696983-2df5703bc20d?auto=format&fit=crop&w=600&q=80",
      desc: "Kiểm tra đèn phản quang, giữ tốc độ ổn định và chọn trạm trả xe thuận đường.",
    },
    {
      id: 3,
      title: "Đi làm bằng xe trợ lực điện trong khu vực nội thành",
      time: "6 phút đọc",
      date: "12/11/2026",
      tag: "Di chuyển",
      image:
        "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=600&q=80",
      desc: "Cách phối hợp giữa đạp cơ và mô-tơ trợ lực để di chuyển nhẹ nhàng mỗi ngày.",
    },
  ];

  const FAQS = [
    {
      q: "Cần những giấy tờ gì để bắt đầu thuê xe",
      a: "Bạn chỉ cần tài khoản Bike Rental đã đăng ký số điện thoại và email. Thủ tục nhận và trả xe được thực hiện mô phỏng trên ứng dụng mà không giữ giấy tờ tùy thân hay đặt cọc tiền mặt.",
    },
    {
      q: "Thời gian thuê tối thiểu và cách tính cước như thế nào",
      a: "Thời gian thuê tối thiểu là 1 giờ. Thời lượng thuê được làm tròn lên theo mốc giờ tiếp theo và đơn giá được chốt cố định (snapshot) tại thời điểm đặt xe.",
    },
    {
      q: "Nếu trả xe muộn hơn giờ dự kiến thì tính phí ra sao",
      a: "Thời gian quá hạn sau giờ kết thúc dự kiến được tính phụ phí 120% đơn giá. Chi phí thực tế được hiển thị rõ ràng khi hoàn tất trả xe.",
    },
    {
      q: "Trợ lý AI hỗ trợ chọn xe bằng cách nào",
      a: "Trợ lý AI phân tích mục đích chuyến đi (đi làm, dạo phố, thể thao, đi hai người), thời lượng và ngân sách để gợi ý các mẫu xe đang sẵn sàng tại trạm.",
    },
  ];

  const TESTIMONIALS = [
    {
      name: "Nguyễn Tuấn Anh",
      role: "Nhân viên văn phòng, Quận 1",
      station: "Trạm Bến Bạch Đằng",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      bike: "Giant Escape 2 City Disc",
      comment:
        "Xe đời mới, phanh đĩa êm và giữ giá cố định rõ ràng. Đặt xe trên ứng dụng mất chưa tới một phút là có thể nhận xe tại trạm.",
    },
    {
      name: "Trần Minh Thảo",
      role: "Sinh viên ĐH RMIT",
      station: "Trạm Thảo Cầm Viên",
      avatar:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80",
      bike: "Asama Tandem",
      comment:
        "Phần tư vấn AI gợi ý đúng mẫu xe đạp đôi phù hợp ngân sách khi mình cần xe đi dạo công viên cuối tuần.",
    },
    {
      name: "Lê Hoàng Nam",
      role: "Kỹ sư phần mềm",
      station: "Trạm Công viên Tao Đàn",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      bike: "Trek Verve+ 2 E-Bike",
      comment:
        "Đơn giá hiển thị minh bạch theo giờ, kiểm tra lịch trống trước khi đi nên không lo tới trạm bị hết xe.",
    },
    {
      name: "Đặng Tuấn Hùng",
      role: "Cư dân Phú Mỹ Hưng",
      station: "Trạm Cầu Ánh Sao",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
      bike: "Giant Talon 29 MTB",
      comment:
        "Cuối tuần gia đình tôi thuê 3 chiếc đạp quanh Hồ Bán Nguyệt. Điểm nhận và trả xe sạch sẽ, thao tác đơn giản.",
    },
  ];

  const heroMaskStyle: any =
    Platform.OS === "web" && isDesktop
      ? {
        backgroundImage:
          "linear-gradient(90deg, #F7F7F5 0%, rgba(247,247,245,0.96) 38%, rgba(247,247,245,0.45) 64%, rgba(247,247,245,0.04) 100%)",
      }
      : {};

  return (
    <View style={styles.screenRoot}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContainer, { alignItems: "center" }]}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          style={[
            styles.contentWrapper,
            { opacity: fadeAnim, width: "100%", maxWidth: 1160 },
          ]}
        >
          {/* QUIET TOP NAVBAR */}
          <View style={styles.topNav}>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.navBrand}
              onPress={() => navigation.navigate("Trang chủ")}
            >
              <View style={styles.navLogoMark}>
                <Ionicons name="bicycle" size={16} color={colors.primary} />
              </View>
              <Text style={styles.navBrandText}>Bike Rental</Text>
            </TouchableOpacity>

            <View style={styles.navRight}>
              {isTablet && (
                <View style={styles.navDesktopLinks}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => navigation.navigate("StationsTab")}
                    style={styles.navLinkItem}
                  >
                    <Text style={styles.navLinkText}>Trạm xe</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => navigation.navigate("Partner")}
                    style={styles.navLinkItem}
                  >
                    <Text style={styles.navLinkText}>Đối tác điểm trạm</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => setIsAiChatOpen(true)}
                    style={styles.navLinkItem}
                  >
                    <Text style={styles.navLinkText}>Tư vấn AI</Text>
                  </TouchableOpacity>
                  {user?.role === "ADMIN" && (
                    <TouchableOpacity
                      accessibilityRole="button"
                      onPress={() => navigation.navigate("Admin")}
                      style={styles.navLinkItem}
                    >
                      <Text style={[styles.navLinkText, { color: colors.primary, fontWeight: "600" }]}>
                        Quản trị
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {token && user ? (
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.userProfilePill}
                  onPress={() => navigation.navigate("Tài khoản")}
                >
                  <View style={styles.userAvatarSm}>
                    <Text style={styles.userAvatarSmText}>
                      {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                    </Text>
                  </View>
                  <Text style={styles.userGreetingText} numberOfLines={1}>
                    {user.full_name?.split(" ").slice(-1)[0] || "Tài khoản"}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.authButtonsRow}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.registerNavBtn}
                    onPress={() =>
                      navigation.navigate("Auth", { initialMode: "register" })
                    }
                  >
                    <Text style={styles.registerNavText}>Đăng ký</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.loginNavBtn}
                    onPress={() =>
                      navigation.navigate("Auth", { initialMode: "login" })
                    }
                  >
                    <Text style={styles.loginNavText}>Đăng nhập</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* SCENE HERO SECTION */}
          <View style={styles.heroSection}>
            {isDesktop ? (
              <ImageBackground
                source={HERO_SCENE}
                style={styles.heroDesktopScene}
                imageStyle={styles.heroSceneImgDesktop}
                resizeMode="cover"
              >
                <View style={[styles.heroDesktopOverlay, heroMaskStyle]}>
                  <View style={styles.heroLeftColumn}>
                    <View style={styles.heroLiveTag}>
                      <View style={styles.signatureDot} />
                      <Text style={styles.heroLiveTagText}>
                        {stations.length || 6} trạm tại TP. Hồ Chí Minh
                      </Text>
                    </View>

                    <Text style={styles.heroMainTitle}>
                      Thuê xe đạp theo giờ trong thành phố
                    </Text>
                    <Text style={styles.heroSubtitle}>
                      Một chiếc xe sẵn sàng tại trạm gần bạn, đơn giá chốt cố định từ 15.000 đ/giờ và mở khóa bằng mã QR.
                    </Text>

                    {/* INTEGRATED SEARCH CONSOLE */}
                    <View style={styles.searchCard}>
                      <View style={styles.segmentedRow}>
                        <TouchableOpacity
                          accessibilityRole="button"
                          style={[
                            styles.segmentBtn,
                            activeRentalTab === "self" && styles.segmentBtnActive,
                          ]}
                          onPress={() => setActiveRentalTab("self")}
                        >
                          <Text
                            style={[
                              styles.segmentText,
                              activeRentalTab === "self" && styles.segmentTextActive,
                            ]}
                          >
                            Xe tự đạp
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          accessibilityRole="button"
                          style={[
                            styles.segmentBtn,
                            activeRentalTab === "electric" && styles.segmentBtnActive,
                          ]}
                          onPress={() => setActiveRentalTab("electric")}
                        >
                          <Text
                            style={[
                              styles.segmentText,
                              activeRentalTab === "electric" && styles.segmentTextActive,
                            ]}
                          >
                            Xe trợ lực điện
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <View style={styles.searchFieldsStack}>
                        <View style={styles.searchFieldsSplit}>
                          <TouchableOpacity
                            accessibilityRole="button"
                            style={[styles.searchField, { flex: 1 }]}
                            onPress={() => setIsLocationModalOpen(true)}
                          >
                            <Ionicons
                              name="location-outline"
                              size={16}
                              color={colors.textSubtle}
                            />
                            <View style={{ flex: 1, marginLeft: 8 }}>
                              <Text style={styles.fieldLabel}>Địa điểm nhận xe</Text>
                              <Text style={styles.fieldValue} numberOfLines={1}>
                                {selectedStationIndex === -1
                                  ? "TP. Hồ Chí Minh"
                                  : currentStationName}
                              </Text>
                            </View>
                            <Ionicons
                              name="chevron-down"
                              size={16}
                              color={colors.textSubtle}
                            />
                          </TouchableOpacity>

                          <View style={styles.fieldDividerVertical} />

                          <TouchableOpacity
                            accessibilityRole="button"
                            style={[styles.searchField, { flex: 1.65 }]}
                            onPress={() => setIsTimeModalOpen(true)}
                          >
                            <Ionicons
                              name="calendar-outline"
                              size={16}
                              color={colors.textSubtle}
                            />
                            <View style={{ flex: 1, marginLeft: 8 }}>
                              <Text style={styles.fieldLabel}>Thời gian thuê</Text>
                              <Text
                                style={[styles.fieldValue, { fontSize: 13 }]}
                                numberOfLines={1}
                              >
                                {rentalTimeDisplay}
                              </Text>
                            </View>
                            <Ionicons
                              name="chevron-down"
                              size={16}
                              color={colors.textSubtle}
                            />
                          </TouchableOpacity>
                        </View>

                        <Button
                          title="Tìm xe đạp"
                          accessibilityLabel="Tìm xe đạp"
                          icon="search"
                          size="md"
                          onPress={() => {
                            syncSearchContext();
                            navigation.navigate("ModelsTab", {
                              category:
                                activeRentalTab === "electric"
                                  ? "electric"
                                  : "self",
                              selectedType:
                                activeRentalTab === "electric" ? 6 : undefined,
                              selectedStation:
                                selectedStationIndex >= 0 && stations.length > 0
                                  ? stations[
                                    selectedStationIndex % stations.length
                                  ]?.id
                                  : undefined,
                              rentalTimeDisplay: rentalTimeDisplay,
                            });
                          }}
                          style={{ marginTop: 12 }}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            ) : (
              /* MOBILE / SMALL VIEWPORT STACK IN READING ORDER */
              <View style={styles.heroMobileStack}>
                <View style={styles.heroLiveTag}>
                  <View style={styles.signatureDot} />
                  <Text style={styles.heroLiveTagText}>
                    {stations.length} trạm tại TP. Hồ Chí Minh
                  </Text>
                </View>

                <Text style={styles.heroMobileTitle}>
                  Thuê xe đạp theo giờ trong thành phố
                </Text>
                <Text style={styles.heroMobileSubtitle}>
                  Một chiếc xe sẵn sàng tại trạm gần bạn, đơn giá cố định từ 15.000 đ/giờ.
                </Text>

                <View style={styles.searchCard}>
                  <View style={[styles.segmentedRow, { width: "100%" }]}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      style={[
                        styles.segmentBtn,
                        { flex: 1 },
                        activeRentalTab === "self" && styles.segmentBtnActive,
                      ]}
                      onPress={() => setActiveRentalTab("self")}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          activeRentalTab === "self" && styles.segmentTextActive,
                        ]}
                      >
                        Xe tự đạp
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      accessibilityRole="button"
                      style={[
                        styles.segmentBtn,
                        { flex: 1 },
                        activeRentalTab === "electric" && styles.segmentBtnActive,
                      ]}
                      onPress={() => setActiveRentalTab("electric")}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          activeRentalTab === "electric" && styles.segmentTextActive,
                        ]}
                      >
                        Trợ lực điện
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.searchFieldMobile}
                    onPress={() => setIsLocationModalOpen(true)}
                  >
                    <Ionicons
                      name="location-outline"
                      size={16}
                      color={colors.textSubtle}
                    />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.fieldLabel}>Địa điểm nhận xe</Text>
                      <Text style={styles.fieldValue} numberOfLines={1}>
                        {selectedStationIndex === -1
                          ? "TP. Hồ Chí Minh"
                          : currentStationName}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={colors.textSubtle}
                    />
                  </TouchableOpacity>

                  <View style={styles.fieldDividerHorizontal} />

                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.searchFieldMobile}
                    onPress={() => setIsTimeModalOpen(true)}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color={colors.textSubtle}
                    />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.fieldLabel}>Thời gian thuê</Text>
                      <Text style={styles.fieldValue} numberOfLines={1}>
                        {rentalTimeDisplay}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={colors.textSubtle}
                    />
                  </TouchableOpacity>

                  <Button
                    title="Tìm xe đạp"
                    accessibilityLabel="Tìm xe đạp"
                    icon="search"
                    size="md"
                    onPress={() => {
                      syncSearchContext();
                      navigation.navigate("ModelsTab", {
                        category:
                          activeRentalTab === "electric" ? "electric" : "self",
                        selectedType:
                          activeRentalTab === "electric" ? 6 : undefined,
                        selectedStation:
                          selectedStationIndex >= 0 && stations.length > 0
                            ? stations[selectedStationIndex % stations.length]?.id
                            : undefined,
                        rentalTimeDisplay: rentalTimeDisplay,
                      });
                    }}
                    style={{ marginTop: 12 }}
                  />
                </View>

                <Image
                  source={HERO_SCENE}
                  style={styles.heroMobileImage}
                  resizeMode="cover"
                />
              </View>
            )}
          </View>

          {/* METRIC STRIP */}
          <View style={[styles.metricStrip, !isTablet && styles.metricStripMobile]}>
            {[
              {
                num: `${
                  models.reduce((acc, m) => acc + (m.bikes?.length || 0), 0) || 156
                }+`,
                label: "Xe sẵn sàng tại trạm",
              },
              { num: `${stations.length || 6}`, label: "Trạm trung tâm TP.HCM" },
              { num: "100%", label: "Kiểm định định kỳ" },
              { num: "15.000đ", label: "Mức giá từ mỗi giờ" },
            ].map((m, idx) => (
              <View
                key={idx}
                style={[
                  isTablet ? styles.metricItemDesktop : styles.metricItemMobile,
                  isTablet && idx > 0 && styles.metricItemBorderLeft,
                  !isTablet && idx % 2 === 1 && styles.metricItemBorderLeft,
                  !isTablet && idx >= 2 && styles.metricItemBorderTop,
                ]}
              >
                <Text style={styles.metricValue}>{m.num}</Text>
                <Text style={styles.metricLabel}>{m.label}</Text>
              </View>
            ))}
          </View>

          {/* QUIET AI ADVISOR ROW */}
          <View style={styles.aiAdvisorRow}>
            <View style={styles.aiAdvisorLeft}>
              <View style={styles.aiAdvisorIconBox}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.aiAdvisorTitle}>
                  Trợ lý tư vấn chọn xe theo nhu cầu
                </Text>
                <Text style={styles.aiAdvisorDesc}>
                  Gợi ý nhanh mẫu xe phù hợp theo quãng đường, mục đích và ngân sách của bạn
                </Text>
              </View>
            </View>
            <Button
              title="Nhờ AI chọn xe"
              accessibilityLabel="Nhờ AI chọn xe"
              size="sm"
              variant="secondary"
              onPress={() => setIsAiChatOpen(true)}
              style={!isTablet ? { marginTop: 12, width: "100%" } : { marginLeft: 16 }}
            />
          </View>

          {/* FEATURED BIKES SECTION */}
          <View style={styles.sectionHeader}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.sectionTitle}>
                {activeRentalTab === "electric"
                  ? "Xe trợ lực điện đời mới"
                  : "Mẫu xe đạp nổi bật"}
              </Text>
              <Text style={styles.sectionSubTitle}>
                Giá niêm yết cố định theo giờ khi đặt xe
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate("ModelsTab", {
                  category: activeRentalTab === "electric" ? "electric" : "self",
                  selectedType: activeRentalTab === "electric" ? 6 : undefined,
                })
              }
            >
              <Text style={styles.seeAllText}>
                Xem tất cả ({displayedHomeModels.length})
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.gridContainer}>
            {models.length === 0
              ? [1, 2, 3].map((idx) => (
                  <View
                    key={`home-sk-${idx}`}
                    style={{
                      width: cardWidth,
                      display: "flex",
                      flexGrow: 0,
                      flexShrink: 0,
                    }}
                  >
                    <BikeCardSkeleton />
                  </View>
                ))
              : displayedHomeModels.slice(0, 6).map((model) => (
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
                      onToggleFavorite={() => {
                        if (!token) {
                          navigation.navigate("Auth", {
                            promptMessage:
                              "Vui lòng đăng nhập để lưu xe vào danh sách yêu thích.",
                          });
                          return;
                        }
                        dispatch(
                          toggleFavorite({ model, isFavorite: isFav(model.id) })
                        );
                      }}
                      onPress={() =>
                        navigation.navigate("ModelDetail", { id: model.id })
                      }
                    />
                  </View>
                ))}
          </View>

          {/* PROMOTIONS (EDITORIAL CARDS — NO OVERLAID BADGES ON DARK IMAGES) */}
          <View style={styles.sectionHeader}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.sectionTitle}>Chương trình ưu đãi</Text>
              <Text style={styles.sectionSubTitle}>
                Mã giảm giá áp dụng trực tiếp khi xác nhận đơn thuê mô phỏng
              </Text>
            </View>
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
            {PROMOTIONS.map((promo) => (
              <TouchableOpacity
                key={promo.id}
                activeOpacity={0.88}
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate("ModelsTab", {
                    category: promo.code === "EBIKE15" ? "electric" : "all",
                    selectedType: promo.code === "EBIKE15" ? 6 : undefined,
                  })
                }
                style={styles.promoCard}
              >
                <Image
                  source={{ uri: promo.bg }}
                  style={styles.promoCardImage}
                  resizeMode="cover"
                />
                <View style={styles.promoCardBody}>
                  <Text style={styles.promoCardTag}>{promo.tag}</Text>
                  <Text style={styles.promoCardTitle}>{promo.title}</Text>
                  <Text style={styles.promoCardDesc} numberOfLines={2}>
                    {promo.desc}
                  </Text>
                  <View style={styles.promoCardFooter}>
                    <View style={styles.keycapCode}>
                      <Text style={styles.keycapCodeText}>{promo.code}</Text>
                    </View>
                    <Text style={styles.promoExpiryText}>{promo.expiry}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* BIKE CATEGORIES */}
          <View style={styles.sectionHeader}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.sectionTitle}>Dòng xe theo nhu cầu</Text>
              <Text style={styles.sectionSubTitle}>
                Từ xe dạo phố hằng ngày đến xe thể thao và xe trợ lực điện
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => navigation.navigate("ModelsTab")}
            >
              <Text style={styles.seeAllText}>
                Tất cả ({types.length || 8})
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.categoryGrid}>
            {BIKE_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                activeOpacity={0.88}
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate("ModelsTab", {
                    selectedType: cat.typeId,
                    category: cat.category,
                  })
                }
                style={[
                  styles.categoryCard,
                  { width: isTablet ? "31.8%" : "48.2%" },
                ]}
              >
                <Image
                  source={{ uri: cat.image }}
                  style={styles.categoryCardImage}
                  resizeMode="cover"
                />
                <View style={styles.categoryCardContent}>
                  <Text style={styles.categoryCardTitle}>{cat.name}</Text>
                  <Text style={styles.categoryCardMeta}>{cat.tag}</Text>
                  <Text style={styles.categoryCardPrice}>{cat.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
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
                  navigation.navigate("ModelsTab", {
                    selectedType: type.id,
                    category: type.id === 6 ? "electric" : "self",
                  })
                }
              >
                <Text style={styles.categoryChipText}>
                  {type.id === 6 ? "Xe trợ lực điện" : type.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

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

          {/* HOW IT WORKS (4 MONO NUMBERED STEPS) */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Quy trình thuê xe bốn bước</Text>
              <Text style={styles.sectionSubTitle}>
                Thao tác trực tiếp trên ứng dụng từ lúc chọn xe đến khi hoàn trả
              </Text>
            </View>
          </View>

          <View style={styles.stepsContainer}>
            {[
              {
                step: "01",
                title: "Chọn xe và trạm",
                desc: "Tìm mẫu xe phù hợp và chọn trạm nhận xe gần tuyến đường của bạn.",
              },
              {
                step: "02",
                title: "Kiểm tra và đặt trước",
                desc: "Chọn khung giờ thuê, hệ thống kiểm tra lịch trống và chốt đơn giá cố định.",
              },
              {
                step: "03",
                title: "Nhận xe tại trạm",
                desc: "Đến trạm trong khung giờ, kiểm tra tình trạng xe và mở khóa QR mô phỏng.",
              },
              {
                step: "04",
                title: "Trả xe và hoàn tất",
                desc: "Đưa xe về trạm, xác nhận trả xe và hoàn tất thanh toán mô phỏng minh bạch.",
              },
            ].map((item, idx) => (
              <Card
                key={idx}
                style={[
                  styles.stepCard,
                  { width: isTablet ? "48.8%" : "100%" },
                ]}
              >
                <Text style={styles.stepMonoNum}>{item.step}</Text>
                <Text style={styles.stepTitle}>{item.title}</Text>
                <Text style={styles.stepDesc}>{item.desc}</Text>
              </Card>
            ))}
          </View>

          {/* PARTNER CTA */}
          <View style={styles.partnerSurfaceCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.partnerEyebrow}>
                Dành cho chủ xe và doanh nghiệp
              </Text>
              <Text style={styles.partnerSurfaceTitle}>
                Đăng ký cho thuê xe đạp hoặc mở điểm trạm mới
              </Text>
              <Text style={styles.partnerSurfaceDesc}>
                Ký gửi xe nhàn rỗi hoặc kết nối mặt bằng quán cà phê, tòa nhà để lắp đặt trụ khóa QR và chia sẻ doanh thu hằng tuần.
              </Text>
              <Button
                title="Đăng ký hợp tác"
                variant="primary"
                size="sm"
                icon="arrow-forward"
                iconPosition="right"
                onPress={() => navigation.navigate("Partner")}
                style={
                  isTablet
                    ? { alignSelf: "flex-start", marginTop: 14 }
                    : { width: "100%", marginTop: 14 }
                }
              />
            </View>
          </View>

          {/* VALUE PROPOSITIONS */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Tiêu chuẩn dịch vụ Bike Rental</Text>
              <Text style={styles.sectionSubTitle}>
                Bảo dưỡng định kỳ, khóa QR và biểu phí công khai theo giờ
              </Text>
            </View>
          </View>

          <View style={styles.valuePropsGrid}>
            {[
              {
                icon: "bicycle-outline",
                title: "Đa dạng dòng xe đời mới",
                desc: "Hơn 100 chiếc xe từ dạo phố, đường trường đến xe trợ lực điện, kiểm tra kỹ thuật trước mỗi chuyến.",
              },
              {
                icon: "qr-code-outline",
                title: "Nhận xe bằng mã QR",
                desc: "Đặt trước trên ứng dụng, mở khóa trực tiếp tại trạm mà không giữ giấy tờ tùy thân.",
              },
              {
                icon: "pricetag-outline",
                title: "Đơn giá cố định khi đặt",
                desc: "Chốt giá snapshot từ 15.000 đ/giờ khi xác nhận đơn, không phát sinh phụ phí ẩn.",
              },
              {
                icon: "shield-checkmark-outline",
                title: "Bảo hiểm và hỗ trợ kỹ thuật",
                desc: "Trang bị nón bảo hiểm tại trạm cùng đội ngũ hỗ trợ kỹ thuật trong khu vực TP.HCM.",
              },
            ].map((vp, idx) => (
              <Card
                key={idx}
                style={[
                  styles.valuePropCard,
                  { width: isTablet ? "48.8%" : "100%" },
                ]}
              >
                <View style={styles.valuePropIconBox}>
                  <Ionicons
                    name={vp.icon as any}
                    size={18}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.valuePropTitle}>{vp.title}</Text>
                <Text style={styles.valuePropDesc}>{vp.desc}</Text>
              </Card>
            ))}
          </View>

          {/* CUSTOMER TESTIMONIALS (NO ITALIC) */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Phản hồi minh họa từ người dùng</Text>
              <Text style={styles.sectionSubTitle}>
                Các tình huống mẫu để trải nghiệm dịch vụ thuê xe
              </Text>
            </View>
          </View>

          <View style={styles.testimonialsGrid}>
            {TESTIMONIALS.map((item, idx) => (
              <Card
                key={idx}
                style={[
                  styles.testimonialCard,
                  { width: isTablet ? "48.8%" : "100%" },
                ]}
              >
                <View style={styles.testimonialHeader}>
                  <Image
                    source={{ uri: item.avatar }}
                    style={styles.testimonialAvatarImage}
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.testimonialName}>{item.name}</Text>
                    <Text style={styles.testimonialStation}>
                      {item.role} · {item.station}
                    </Text>
                  </View>
                </View>
                <Text style={styles.testimonialComment}>{item.comment}</Text>
                <Text style={styles.testimonialBikeMeta}>
                  Đã thuê: {item.bike}
                </Text>
              </Card>
            ))}
          </View>

          {/* CYCLING ARTICLES */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Cẩm nang đạp xe TP.HCM</Text>
              <Text style={styles.sectionSubTitle}>
                Gợi ý cung đường và lưu ý di chuyển an toàn trong đô thị
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => navigation.navigate("ModelsTab")}
            >
              <Text style={styles.seeAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.articlesGrid}>
            {CYCLING_ARTICLES.map((article) => (
              <TouchableOpacity
                key={article.id}
                activeOpacity={0.88}
                accessibilityRole="button"
                onPress={() => navigation.navigate("ModelsTab")}
                style={[
                  styles.articleCard,
                  { width: isTablet ? "31.8%" : "100%" },
                ]}
              >
                <Image
                  source={{ uri: article.image }}
                  style={styles.articleImage}
                  resizeMode="cover"
                />
                <View style={styles.articleContent}>
                  <View style={styles.articleTagRow}>
                    <Text style={styles.articleTagText}>{article.tag}</Text>
                    <Text style={styles.articleMetaText}>
                      {article.date} · {article.time}
                    </Text>
                  </View>
                  <Text style={styles.articleTitle} numberOfLines={2}>
                    {article.title}
                  </Text>
                  <Text style={styles.articleDesc} numberOfLines={2}>
                    {article.desc}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* FAQ SECTION */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Câu hỏi thường gặp</Text>
              <Text style={styles.sectionSubTitle}>
                Quy trình nhận trả xe, biểu phí và hỗ trợ trên ứng dụng
              </Text>
            </View>
          </View>

          <View style={styles.faqContainer}>
            {FAQS.map((faq, idx) => {
              const isExpanded = expandedFaq === idx;
              return (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.85}
                  onPress={() => setExpandedFaq(isExpanded ? null : idx)}
                  style={styles.faqCard}
                >
                  <View style={styles.faqQuestionRow}>
                    <Text style={styles.faqQuestionText}>{faq.q}</Text>
                    <Ionicons
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={16}
                      color={colors.textSubtle}
                    />
                  </View>
                  {isExpanded && (
                    <Text style={styles.faqAnswerText}>{faq.a}</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* PARTNER VISUAL BANNER */}
          <View style={styles.partnerBannerCard}>
            <ImageBackground
              source={{ uri: PARTNER_BG }}
              style={styles.partnerBannerBg}
              imageStyle={{ borderRadius: radii.panel }}
              resizeMode="cover"
            >
              <View style={styles.partnerBannerOverlay}>
                <View style={styles.partnerBannerContent}>
                  <Text style={styles.partnerBannerEyebrow}>
                    Mạng lưới trạm đối tác
                  </Text>
                  <Text style={styles.partnerBannerTitle}>
                    Hợp tác mở điểm trạm và ký gửi xe đạp cùng Bike Rental
                  </Text>
                  <Text style={styles.partnerBannerDesc}>
                    Hỗ trợ lắp đặt trụ khóa QR và bảo hiểm phương tiện cho quán cà phê, khách sạn và tòa nhà tại TP. Hồ Chí Minh.
                  </Text>
                  <View style={styles.partnerBtnRow}>
                    <Button
                      title="Đăng ký hợp tác ngay"
                      variant="primary"
                      size="sm"
                      icon="arrow-forward"
                      iconPosition="right"
                      onPress={() => navigation.navigate("Partner")}
                    />
                    <Text style={styles.partnerHotlineText}>
                      Hotline: 1900 6868 (07:00 - 22:00)
                    </Text>
                  </View>
                </View>
              </View>
            </ImageBackground>
          </View>

          {/* FOOTER */}
          <View style={styles.footerContainer}>
            <View style={styles.footerTop}>
              <View style={styles.footerBrand}>
                <View style={styles.footerBrandRow}>
                  <View style={styles.navLogoMark}>
                    <Ionicons name="bicycle" size={16} color={colors.primary} />
                  </View>
                  <Text style={styles.footerBrandName}>Bike Rental</Text>
                </View>
                <Text style={styles.footerLegalName}>
                  Công ty TNHH Dịch vụ Vận tải Xanh Bike Rental Việt Nam
                </Text>
                <Text style={styles.footerBrandDesc}>
                  Nền tảng thuê xe đạp theo giờ và xe trợ lực điện tại TP. Hồ Chí Minh.
                </Text>
                <Text style={styles.footerDetailText}>
                  Tòa nhà Green Tower, Đường Tôn Đức Thắng, Quận 1, TP.HCM · 1900 6868 · hotro@bikerental.vn
                </Text>
              </View>

              <View style={styles.footerLinksGrid}>
                <View style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>Dịch vụ</Text>
                  <TouchableOpacity onPress={() => navigation.navigate("ModelsTab")}>
                    <Text style={styles.footerLink}>Bảng giá thuê xe</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate("StationsTab")}>
                    <Text style={styles.footerLink}>Hệ thống {stations.length} trạm TP.HCM</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate("ModelsTab", { category: "electric" })
                    }
                  >
                    <Text style={styles.footerLink}>Xe trợ lực điện</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>Quy định</Text>
                  <Text style={styles.footerLink}>Quy trình nhận và trả xe</Text>
                  <Text style={styles.footerLink}>Biểu phí quá giờ</Text>
                  <Text style={styles.footerLink}>Chính sách bảo mật</Text>
                </View>

                <View style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>Đối tác</Text>
                  <TouchableOpacity onPress={() => navigation.navigate("Partner")}>
                    <Text style={styles.footerLink}>Ký gửi xe cá nhân</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate("Partner")}>
                    <Text style={styles.footerLink}>Mở điểm trạm doanh nghiệp</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>Thanh toán mô phỏng</Text>
                  <View style={styles.paymentBadgesRow}>
                    {["MoMo", "VNPay", "VietQR", "Visa"].map((pm) => (
                      <View key={pm} style={styles.paymentBadge}>
                        <Text style={styles.paymentBadgeText}>{pm}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.footerDivider} />

            <Text style={styles.footerCopyright}>
              © 2026 Bike Rental · Ứng dụng thuê xe đạp theo giờ tại TP. Hồ Chí Minh
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* AI CHAT BOX WIDGET (TRIGGERED BY TOP NAV OR BANNER) */}
      <AiChatBox
        isOpen={isAiChatOpen}
        onClose={() => setIsAiChatOpen(false)}
        mode="floating"
      />

      {/* MODAL 1: LOCATION & PREFERENCES */}
      <Modal
        visible={isLocationModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLocationModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn địa điểm và nhu cầu</Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setIsLocationModalOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator={false}>
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionLabel}>Địa điểm nhận xe</Text>
                <TouchableOpacity
                  style={styles.selectTrigger}
                  onPress={() =>
                    setIsStationPickerDropdownOpen(!isStationPickerDropdownOpen)
                  }
                >
                  <Text style={styles.selectTriggerText}>
                    {currentStationName}
                  </Text>
                  <Ionicons
                    name={
                      isStationPickerDropdownOpen
                        ? "chevron-up"
                        : "chevron-down"
                    }
                    size={16}
                    color={colors.textSubtle}
                  />
                </TouchableOpacity>

                {isStationPickerDropdownOpen && (
                  <View style={styles.dropdownList}>
                    <TouchableOpacity
                      style={[
                        styles.dropdownItem,
                        selectedStationIndex === -1 &&
                        styles.dropdownItemActive,
                      ]}
                      onPress={() => {
                        setSelectedStationIndex(-1);
                        setIsStationPickerDropdownOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          selectedStationIndex === -1 &&
                          styles.dropdownItemTextActive,
                        ]}
                      >
                        TP. Hồ Chí Minh (Tất cả trạm)
                      </Text>
                    </TouchableOpacity>

                    {stations.map((st, idx) => (
                      <TouchableOpacity
                        key={st.id}
                        style={[
                          styles.dropdownItem,
                          selectedStationIndex === idx &&
                          styles.dropdownItemActive,
                        ]}
                        onPress={() => {
                          setSelectedStationIndex(idx);
                          setIsStationPickerDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            selectedStationIndex === idx &&
                            styles.dropdownItemTextActive,
                          ]}
                        >
                          {st.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.modalDivider} />

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionLabel}>Theo nhu cầu</Text>
                <View style={styles.chipsWrap}>
                  {[
                    { id: "ghế trẻ em", label: "Ghế trẻ em" },
                    { id: "dạo phố", label: "Dạo phố" },
                    { id: "công việc", label: "Đi làm hằng ngày" },
                    { id: "cắm trại", label: "Chở đồ, dã ngoại" },
                    { id: "cặp đôi", label: "Đi hai người" },
                  ].map((chip) => {
                    const isSelected = selectedDemand === chip.id;
                    return (
                      <TouchableOpacity
                        key={chip.id}
                        style={[styles.chip, isSelected && styles.chipActive]}
                        onPress={() =>
                          setSelectedDemand(isSelected ? null : chip.id)
                        }
                      >
                        <Text
                          style={[
                            styles.chipText,
                            isSelected && styles.chipTextActive,
                          ]}
                        >
                          {chip.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.modalDivider} />

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionLabel}>Loại truyền động</Text>
                <View style={styles.chipsWrap}>
                  {[
                    { id: "xe điện", label: "Xe trợ lực điện" },
                    { id: "xe hybrid", label: "Xe hybrid" },
                    { id: "xe thể thao", label: "Xe thể thao" },
                  ].map((chip) => {
                    const isSelected = selectedTrend === chip.id;
                    return (
                      <TouchableOpacity
                        key={chip.id}
                        style={[styles.chip, isSelected && styles.chipActive]}
                        onPress={() =>
                          setSelectedTrend(isSelected ? null : chip.id)
                        }
                      >
                        <Text
                          style={[
                            styles.chipText,
                            isSelected && styles.chipTextActive,
                          ]}
                        >
                          {chip.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.modalDivider} />

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionLabel}>Ngân sách</Text>
                <View style={styles.chipsWrap}>
                  {[
                    { id: "giá rẻ", label: "Dưới 25.000 đ/h" },
                    { id: "tiết kiệm", label: "Tiết kiệm gói 4h" },
                  ].map((chip) => {
                    const isSelected = selectedBudget === chip.id;
                    return (
                      <TouchableOpacity
                        key={chip.id}
                        style={[styles.chip, isSelected && styles.chipActive]}
                        onPress={() =>
                          setSelectedBudget(isSelected ? null : chip.id)
                        }
                      >
                        <Text
                          style={[
                            styles.chipText,
                            isSelected && styles.chipTextActive,
                          ]}
                        >
                          {chip.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Tìm xe"
                variant="primary"
                size="sm"
                onPress={handleApplyLocationSearch}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: TIME PICKER */}
      <Modal
        visible={isTimeModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsTimeModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { maxWidth: 660 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thời gian thuê</Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setIsTimeModalOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.timeTabsRow}>
              <TouchableOpacity
                style={[
                  styles.timeTab,
                  timeRentalMode === "day" && styles.timeTabActive,
                ]}
                onPress={() => {
                  setTimeRentalMode("day");
                  if (calEndDay <= calStartDay) setCalEndDay(calStartDay + 1);
                }}
              >
                <Text
                  style={[
                    styles.timeTabText,
                    timeRentalMode === "day" && styles.timeTabTextActive,
                  ]}
                >
                  Thuê ngày
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.timeTab,
                  timeRentalMode === "hour" && styles.timeTabActive,
                ]}
                onPress={() => {
                  setTimeRentalMode("hour");
                  setCalEndDay(calStartDay);
                }}
              >
                <Text
                  style={[
                    styles.timeTabText,
                    timeRentalMode === "hour" && styles.timeTabTextActive,
                  ]}
                >
                  Thuê giờ
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator={false}>
              <View style={styles.calendarWrapper}>
                <View style={styles.monthHeader}>
                  <TouchableOpacity
                    style={styles.monthNavBtn}
                    disabled={!isTablet && mobileViewMonth === 11}
                    onPress={() => {
                      if (!isTablet) setMobileViewMonth(11);
                    }}
                  >
                    <Ionicons
                      name="chevron-back"
                      size={16}
                      color={
                        !isTablet && mobileViewMonth === 11
                          ? colors.border
                          : colors.text
                      }
                    />
                  </TouchableOpacity>

                  <View style={styles.monthHeaderTitlesRow}>
                    {isTablet ? (
                      <>
                        <Text style={[styles.monthTitle, { flex: 1, textAlign: "center" }]}>
                          Tháng 11
                        </Text>
                        <Text style={[styles.monthTitle, { flex: 1, textAlign: "center" }]}>
                          Tháng 12
                        </Text>
                      </>
                    ) : (
                      <Text style={styles.monthTitle}>
                        {mobileViewMonth === 11 ? "Tháng 11" : "Tháng 12"}
                      </Text>
                    )}
                  </View>

                  <TouchableOpacity
                    style={styles.monthNavBtn}
                    disabled={!isTablet && mobileViewMonth === 12}
                    onPress={() => {
                      if (!isTablet) setMobileViewMonth(12);
                    }}
                  >
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={
                        !isTablet && mobileViewMonth === 12
                          ? colors.border
                          : colors.text
                      }
                    />
                  </TouchableOpacity>
                </View>

                <View
                  style={[
                    styles.dualCalendarContainer,
                    !isTablet && { flexDirection: "column" },
                  ]}
                >
                  {(isTablet || mobileViewMonth === 11) && (
                    <View style={[styles.monthColumn, !isTablet && { width: "100%" }]}>
                      <View style={styles.weekdaysRow}>
                        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((w, i) => (
                          <Text key={`nov-w-${i}`} style={styles.weekdayText}>
                            {w}
                          </Text>
                        ))}
                      </View>
                      <View style={styles.datesGrid}>
                        {[null, null, null, null, null, null].map((_, i) => (
                          <View key={`nov-empty-${i}`} style={styles.calendarCell} />
                        ))}
                        {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
                          const val = 1100 + day;
                          const startVal = calStartMonth * 100 + calStartDay;
                          const endVal = calEndMonth * 100 + calEndDay;
                          const isStart = val === startVal;
                          const isEnd = val === endVal;
                          const isInRange =
                            timeRentalMode === "day" &&
                            val > startVal &&
                            val < endVal;
                          const isPast = day < 17;

                          return (
                            <TouchableOpacity
                              key={`nov-day-${day}`}
                              disabled={isPast}
                              style={[
                                styles.calendarCell,
                                isInRange && styles.cellInRange,
                                isStart && styles.cellStart,
                                isEnd && styles.cellEnd,
                              ]}
                              onPress={() => handleDayClick(11, day)}
                            >
                              <View
                                style={[
                                  styles.dayCircle,
                                  (isStart || isEnd) && styles.dayCircleActive,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.dayNumberText,
                                    isPast && styles.dayNumberPast,
                                    (isStart || isEnd) && styles.dayNumberActive,
                                  ]}
                                >
                                  {day}
                                </Text>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  )}

                  {(isTablet || mobileViewMonth === 12) && (
                    <View style={[styles.monthColumn, !isTablet && { width: "100%" }]}>
                      <View style={styles.weekdaysRow}>
                        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((w, i) => (
                          <Text key={`dec-w-${i}`} style={styles.weekdayText}>
                            {w}
                          </Text>
                        ))}
                      </View>
                      <View style={styles.datesGrid}>
                        {[null].map((_, i) => (
                          <View key={`dec-empty-${i}`} style={styles.calendarCell} />
                        ))}
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                          const val = 1200 + day;
                          const startVal = calStartMonth * 100 + calStartDay;
                          const endVal = calEndMonth * 100 + calEndDay;
                          const isStart = val === startVal;
                          const isEnd = val === endVal;
                          const isInRange =
                            timeRentalMode === "day" &&
                            val > startVal &&
                            val < endVal;

                          return (
                            <TouchableOpacity
                              key={`dec-day-${day}`}
                              style={[
                                styles.calendarCell,
                                isInRange && styles.cellInRange,
                                isStart && styles.cellStart,
                                isEnd && styles.cellEnd,
                              ]}
                              onPress={() => handleDayClick(12, day)}
                            >
                              <View
                                style={[
                                  styles.dayCircle,
                                  (isStart || isEnd) && styles.dayCircleActive,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.dayNumberText,
                                    (isStart || isEnd) && styles.dayNumberActive,
                                  ]}
                                >
                                  {day}
                                </Text>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </View>
              </View>

              {/* HOUR DROPDOWNS */}
              <View style={styles.timeDropdownsContainer}>
                <View style={styles.timeDropdownBlock}>
                  <Text style={styles.timeDropdownLabel}>Nhận xe</Text>
                  <TouchableOpacity
                    style={styles.timeBox}
                    onPress={() => {
                      setIsPickupHourDropdownOpen(!isPickupHourDropdownOpen);
                      setIsReturnHourDropdownOpen(false);
                    }}
                  >
                    <Text style={styles.timeBoxText}>{pickupHour}</Text>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={colors.textSubtle}
                    />
                  </TouchableOpacity>

                  {isPickupHourDropdownOpen && (
                    <View style={styles.hoursDropdownList}>
                      {[
                        "06:00",
                        "07:00",
                        "08:00",
                        "09:00",
                        "10:00",
                        "12:00",
                        "14:00",
                        "16:00",
                        "18:00",
                        "20:00",
                        "21:00",
                      ].map((h) => (
                        <TouchableOpacity
                          key={`p-${h}`}
                          style={styles.hourItem}
                          onPress={() => {
                            setPickupHour(h);
                            setIsPickupHourDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.hourItemText,
                              pickupHour === h && styles.hourItemTextActive,
                            ]}
                          >
                            {h}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                <View style={styles.timeArrowBox}>
                  <Ionicons
                    name="arrow-forward"
                    size={16}
                    color={colors.textSubtle}
                  />
                </View>

                <View style={styles.timeDropdownBlock}>
                  <Text style={styles.timeDropdownLabel}>Trả xe</Text>
                  <TouchableOpacity
                    style={styles.timeBox}
                    onPress={() => {
                      setIsReturnHourDropdownOpen(!isReturnHourDropdownOpen);
                      setIsPickupHourDropdownOpen(false);
                    }}
                  >
                    <Text style={styles.timeBoxText}>{returnHour}</Text>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={colors.textSubtle}
                    />
                  </TouchableOpacity>

                  {isReturnHourDropdownOpen && (
                    <View style={styles.hoursDropdownList}>
                      {[
                        "08:00",
                        "10:00",
                        "12:00",
                        "14:00",
                        "16:00",
                        "18:00",
                        "20:00",
                        "21:00",
                        "22:00",
                      ].map((h) => (
                        <TouchableOpacity
                          key={`r-${h}`}
                          style={styles.hourItem}
                          onPress={() => {
                            setReturnHour(h);
                            setIsReturnHourDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.hourItemText,
                              returnHour === h && styles.hourItemTextActive,
                            ]}
                          >
                            {h}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            </ScrollView>

            <View style={styles.timeFooter}>
              <View>
                <Text style={styles.timeSummaryDate}>{getSummaryText()}</Text>
                <Text style={styles.timeSummaryDuration}>
                  Thời gian thuê:{" "}
                  <Text style={{ color: colors.primary, fontWeight: "600" }}>
                    {getDurationText()}
                  </Text>
                </Text>
              </View>

              <Button
                title="Tiếp tục"
                variant="primary"
                size="sm"
                onPress={handleApplyTimeSelection}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    paddingBottom: 48,
  },
  contentWrapper: {
    width: "100%",
  },
  /* TOP NAV */
  topNav: {
    width: "100%",
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  navBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navLogoMark: {
    width: 32,
    height: 32,
    borderRadius: radii.control,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  navBrandText: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
  },
  navRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  navDesktopLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  navLinkItem: {
    paddingVertical: 6,
  },
  navLinkText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textMuted,
  },
  authButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  registerNavBtn: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  registerNavText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textMuted,
  },
  loginNavBtn: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
    alignItems: "center",
    justifyContent: "center",
  },
  loginNavText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  userProfilePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: colors.cardBg,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userAvatarSm: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatarSmText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  userGreetingText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.text,
    maxWidth: 96,
  },
  /* HERO SECTION */
  heroSection: {
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  heroDesktopScene: {
    width: "100%",
    minHeight: 480,
    borderRadius: radii.panel,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.background,
  },
  heroSceneImgDesktop: {
    borderRadius: radii.panel,
  },
  heroDesktopOverlay: {
    flex: 1,
    paddingHorizontal: 40,
    paddingVertical: 48,
    justifyContent: "center",
  },
  heroLeftColumn: {
    maxWidth: 560,
  },
  heroLiveTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  signatureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primaryDot,
  },
  heroLiveTagText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textMuted,
  },
  heroMainTitle: {
    fontSize: 40,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 46,
    letterSpacing: -0.6,
  },
  heroSubtitle: {
    fontSize: 16,
    color: colors.textMuted,
    lineHeight: 24,
    marginTop: 12,
    marginBottom: 24,
    maxWidth: 460,
  },
  heroMobileStack: {
    paddingTop: 8,
  },
  heroMobileTitle: {
    fontSize: 28,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  heroMobileSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 16,
  },
  heroMobileImage: {
    width: "100%",
    height: 180,
    borderRadius: radii.card,
    marginTop: 16,
  },
  /* SEARCH CONSOLE */
  searchCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    shadowColor: "#181816",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  segmentedRow: {
    flexDirection: "row",
    backgroundColor: colors.surfaceRaised,
    padding: 4,
    borderRadius: radii.control,
    alignSelf: "flex-start",
    gap: 4,
    marginBottom: 12,
  },
  segmentBtn: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: radii.tag,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentBtnActive: {
    backgroundColor: colors.cardBg,
    shadowColor: "#181816",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textMuted,
  },
  segmentTextActive: {
    color: colors.text,
    fontWeight: "600",
  },
  searchFieldsStack: {},
  searchFieldsSplit: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchField: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  searchFieldMobile: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  fieldLabel: {
    fontSize: 11,
    color: colors.textSubtle,
    fontWeight: "500",
  },
  fieldValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginTop: 2,
  },
  fieldDividerVertical: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
    marginHorizontal: 12,
  },
  fieldDividerHorizontal: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 2,
  },
  /* METRIC STRIP */
  metricStrip: {
    flexDirection: "row",
    backgroundColor: colors.cardBg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: 16,
    marginBottom: 20,
    paddingVertical: 16,
  },
  metricStripMobile: {
    flexWrap: "wrap",
    paddingVertical: 4,
  },
  metricItemDesktop: {
    flex: 1,
    paddingHorizontal: 20,
  },
  metricItemMobile: {
    width: "50%",
    flexShrink: 0,
    flexGrow: 0,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  metricItemBorderLeft: {
    borderLeftWidth: 1,
    borderLeftColor: colors.borderLight,
  },
  metricItemBorderTop: {
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "500",
    color: colors.text,
    fontFamily: fonts.mono,
  },
  metricLabel: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 4,
  },
  /* AI ADVISOR ROW */
  aiAdvisorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 32,
  },
  aiAdvisorLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 240,
  },
  aiAdvisorIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.control,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  aiAdvisorTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  aiAdvisorDesc: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  /* SECTION HEADERS */
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    marginBottom: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
    letterSpacing: -0.2,
  },
  sectionSubTitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.primary,
  },
  /* FEATURED BIKES & STATIONS GRID */
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "flex-start",
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  /* PROMOTIONS */
  promoScroll: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 24,
  },
  promoCard: {
    width: 260,
    backgroundColor: colors.cardBg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  promoCardImage: {
    width: "100%",
    height: 112,
    backgroundColor: colors.surfaceRaised,
  },
  promoCardBody: {
    padding: 16,
    flex: 1,
    justifyContent: "space-between",
  },
  promoCardTag: {
    fontSize: 11,
    fontWeight: "500",
    color: colors.primary,
    marginBottom: 4,
  },
  promoCardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  promoCardDesc: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 17,
  },
  promoCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: 10,
    marginTop: 12,
  },
  keycapCode: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.tag,
  },
  keycapCodeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.text,
    fontFamily: fonts.mono,
  },
  promoExpiryText: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  /* CATEGORIES */
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  categoryCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: 12,
  },
  categoryCardImage: {
    width: "100%",
    height: 116,
    backgroundColor: colors.surfaceRaised,
  },
  categoryCardContent: {
    padding: 14,
  },
  categoryCardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  categoryCardMeta: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 2,
  },
  categoryCardPrice: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.primary,
    marginTop: 6,
    fontFamily: fonts.mono,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 20,
  },
  categoryChip: {
    backgroundColor: colors.cardBg,
    borderColor: colors.border,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.control,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.text,
  },
  /* STEPS */
  stepsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  stepCard: {
    padding: 20,
    marginBottom: 12,
  },
  stepMonoNum: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
    fontFamily: fonts.mono,
    marginBottom: 8,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  stepDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 19,
    marginTop: 4,
  },
  /* PARTNER SURFACE */
  partnerSurfaceCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: radii.card,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
  },
  partnerEyebrow: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.primary,
    marginBottom: 6,
  },
  partnerSurfaceTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 26,
  },
  partnerSurfaceDesc: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 640,
  },
  /* VALUE PROPS */
  valuePropsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  valuePropCard: {
    padding: 20,
    marginBottom: 12,
  },
  valuePropIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.control,
    backgroundColor: colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  valuePropTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  valuePropDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 19,
    marginTop: 4,
  },
  /* TESTIMONIALS */
  testimonialsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  testimonialCard: {
    padding: 20,
    marginBottom: 12,
  },
  testimonialHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  testimonialAvatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceRaised,
  },
  testimonialName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  testimonialStation: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 2,
  },
  testimonialComment: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 20,
  },
  testimonialBikeMeta: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 10,
    fontWeight: "500",
  },
  /* ARTICLES */
  articlesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  articleCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: 12,
  },
  articleImage: {
    width: "100%",
    height: 140,
    backgroundColor: colors.surfaceRaised,
  },
  articleContent: {
    padding: 16,
  },
  articleTagRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  articleTagText: {
    fontSize: 11,
    fontWeight: "500",
    color: colors.primary,
  },
  articleMetaText: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  articleTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 21,
  },
  articleDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
    marginTop: 6,
  },
  /* FAQ */
  faqContainer: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 28,
  },
  faqCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  faqQuestionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  faqQuestionText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    flex: 1,
    paddingRight: 12,
  },
  faqAnswerText: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 12,
    lineHeight: 20,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: 12,
  },
  /* PARTNER VISUAL BANNER */
  partnerBannerCard: {
    marginHorizontal: 16,
    marginBottom: 28,
    borderRadius: radii.panel,
    overflow: "hidden",
  },
  partnerBannerBg: {
    minHeight: 240,
    justifyContent: "center",
  },
  partnerBannerOverlay: {
    flex: 1,
    backgroundColor: "rgba(24, 24, 22, 0.72)",
    justifyContent: "center",
    padding: 28,
    borderRadius: radii.panel,
  },
  partnerBannerContent: {
    maxWidth: 600,
  },
  partnerBannerEyebrow: {
    fontSize: 12,
    fontWeight: "500",
    color: "#A7F3D0",
    marginBottom: 8,
  },
  partnerBannerTitle: {
    color: colors.white,
    fontSize: 22,
    fontWeight: "600",
    lineHeight: 28,
  },
  partnerBannerDesc: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 16,
  },
  partnerBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
  },
  partnerHotlineText: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13,
    fontFamily: fonts.mono,
  },
  /* FOOTER */
  footerContainer: {
    marginHorizontal: 16,
    backgroundColor: colors.cardBg,
    borderRadius: radii.panel,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
  },
  footerTop: {
    gap: 24,
  },
  footerBrand: {
    maxWidth: 520,
  },
  footerBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  footerBrandName: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
  },
  footerLegalName: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.text,
    marginBottom: 4,
  },
  footerBrandDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 19,
    marginBottom: 8,
  },
  footerDetailText: {
    fontSize: 12,
    color: colors.textSubtle,
    lineHeight: 18,
  },
  footerLinksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 24,
  },
  footerCol: {
    minWidth: 140,
    flex: 1,
  },
  footerColTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  footerLink: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 6,
  },
  paymentBadgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  paymentBadge: {
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.tag,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentBadgeText: {
    fontSize: 11,
    fontWeight: "500",
    color: colors.text,
    fontFamily: fonts.mono,
  },
  footerDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 20,
  },
  footerCopyright: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  /* MODALS */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(24, 24, 22, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 560,
    backgroundColor: colors.cardBg,
    borderRadius: radii.panel,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    shadowColor: "#181816",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.control,
    backgroundColor: colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSection: {
    marginBottom: 12,
  },
  modalSectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  selectTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: 14,
    height: 44,
  },
  selectTriggerText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  dropdownList: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    marginTop: 6,
    overflow: "hidden",
  },
  dropdownItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  dropdownItemActive: {
    backgroundColor: colors.primaryLighter,
  },
  dropdownItemText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: "500",
  },
  dropdownItemTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  modalDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 12,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLighter,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textMuted,
  },
  chipTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  /* TIME MODAL */
  timeTabsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    marginBottom: 16,
  },
  timeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  timeTabActive: {
    borderBottomColor: colors.primary,
  },
  timeTabText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textSubtle,
  },
  timeTabTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  calendarWrapper: {
    backgroundColor: colors.background,
    borderRadius: radii.card,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: 16,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  monthNavBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.control,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  monthTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  monthHeaderTitlesRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginHorizontal: 12,
  },
  dualCalendarContainer: {
    flexDirection: "row",
    gap: 20,
    justifyContent: "space-between",
  },
  monthColumn: {
    flex: 1,
  },
  weekdaysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  weekdayText: {
    width: "14%",
    textAlign: "center",
    fontSize: 11,
    fontWeight: "500",
    color: colors.textSubtle,
  },
  datesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  calendarCell: {
    width: "14.28%",
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 1,
  },
  cellInRange: {
    backgroundColor: colors.primaryLight,
  },
  cellStart: {
    backgroundColor: colors.primaryLight,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  cellEnd: {
    backgroundColor: colors.primaryLight,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleActive: {
    backgroundColor: colors.primary,
  },
  dayNumberText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.text,
    fontFamily: fonts.mono,
  },
  dayNumberPast: {
    color: colors.border,
  },
  dayNumberActive: {
    color: colors.white,
    fontWeight: "600",
  },
  timeDropdownsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  timeDropdownBlock: {
    flex: 1,
    position: "relative",
  },
  timeDropdownLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
    marginBottom: 6,
  },
  timeBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: 14,
    height: 44,
  },
  timeBoxText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    fontFamily: fonts.mono,
  },
  timeArrowBox: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 8,
    marginTop: 20,
  },
  hoursDropdownList: {
    position: "absolute",
    top: 68,
    left: 0,
    right: 0,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    zIndex: 99,
    maxHeight: 160,
  },
  hourItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  hourItemText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: "500",
    fontFamily: fonts.mono,
  },
  hourItemTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  timeFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  timeSummaryDate: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    fontFamily: fonts.mono,
  },
  timeSummaryDuration: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
});
