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
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchModels, fetchStations, fetchTypes, toggleFavorite } from "../slices/data";
import { Button, BikeCard, StationCard, Card } from "../components/ui";
import { AiChatBox } from "../components/AiChatBox";
import { colors } from "../theme/config";
import { getImageUrl } from "../utils/format";

const HERO_BG = getImageUrl("/media/hero-banner.webp");

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { models, stations, types, favorites } = useAppSelector(
    (state) => state.data
  );
  const { token, user } = useAppSelector((state) => state.session);

  const [activeRentalTab, setActiveRentalTab] = useState<"self" | "electric" | "ai">(
    "self"
  );
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [selectedStationIndex, setSelectedStationIndex] = useState(-1);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Mioto-style Modals
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [isStationPickerDropdownOpen, setIsStationPickerDropdownOpen] = useState(false);

  // Preference filters in Location Modal (matching Image 1)
  const [selectedDemand, setSelectedDemand] = useState<string | null>(null);
  const [selectedTrend, setSelectedTrend] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);

  // Time filters in Time Modal (matching Image 2)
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
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [dispatch, types.length, models.length, stations.length]);

  const isDesktop = width >= 768;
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
    if (activeRentalTab === "self") return m.type_id !== 6;
    return true;
  });

  const currentStationName =
    selectedStationIndex === -1 || stations.length === 0
      ? "TP. Hồ Chí Minh (Tất cả trạm)"
      : stations[selectedStationIndex % stations.length]?.name;

  const toggleStation = () => {
    if (stations.length > 0) {
      if (selectedStationIndex === -1) {
        setSelectedStationIndex(0);
      } else if (selectedStationIndex === stations.length - 1) {
        setSelectedStationIndex(-1); // cycle back to all stations
      } else {
        setSelectedStationIndex((prev) => prev + 1);
      }
    }
  };

  const getDayOfWeekName = (month: number, day: number) => {
    const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    if (month === 11) {
      const idx = (6 + (day - 1)) % 7;
      return weekdays[idx];
    } else {
      const idx = (1 + (day - 1)) % 7;
      return weekdays[idx];
    }
  };

  const getDurationText = () => {
    if (timeRentalMode === "day") {
      let diffDays = 0;
      if (calEndMonth === calStartMonth) {
        diffDays = Math.max(1, calEndDay - calStartDay);
      } else {
        diffDays = (30 - calStartDay) + calEndDay;
      }
      return `${diffDays} ngày`;
    } else {
      const pickH = parseInt(pickupHour.split(":")[0], 10);
      const retH = parseInt(returnHour.split(":")[0], 10);
      const diffHours = Math.max(1, retH >= pickH ? retH - pickH : 24 - pickH + retH);
      return `${diffHours} giờ`;
    }
  };

  const getSummaryText = () => {
    const startWd = getDayOfWeekName(calStartMonth, calStartDay);
    const endWd = getDayOfWeekName(calEndMonth, calEndDay);
    if (timeRentalMode === "day") {
      return `${pickupHour} ${startWd}, ${calStartDay}/${calStartMonth} - ${returnHour} ${endWd}, ${calEndDay}/${calEndMonth}`;
    } else {
      return `${pickupHour} - ${returnHour} ${startWd}, ${calStartDay}/${calStartMonth}`;
    }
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

  const handleApplyLocationSearch = () => {
    setIsLocationModalOpen(false);
    let typeId: number | undefined;
    if (selectedDemand === "ghế trẻ em") typeId = 7;
    else if (selectedDemand === "thể thao") typeId = 3;
    else if (selectedDemand === "địa hình") typeId = 2;
    else if (selectedDemand === "cặp đôi") typeId = 8;
    else if (selectedDemand === "cắm trại") typeId = 4;
    else if (selectedDemand === "dạo phố" || selectedDemand === "công việc") typeId = 1;

    if (selectedTrend === "xe điện") typeId = 6;
    else if (selectedTrend === "xe hybrid" || selectedTrend === "xe thể thao") typeId = 3;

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
    if (timeRentalMode === "day") {
      setRentalTimeDisplay(
        `${pickupHour} ${calStartDay}/${calStartMonth} - ${returnHour} ${calEndDay}/${calEndMonth} (${getDurationText()})`
      );
    } else {
      setRentalTimeDisplay(`Hôm nay: ${pickupHour} - ${returnHour} (${getDurationText()})`);
    }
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
      tag: "Cuối tuần thảnh thơi",
      title: "Thuê 3 giờ tặng 1 giờ",
      desc: "Áp dụng cho mọi trạm tại Quận 1 & Quận 7",
      code: "WEEKEND4H",
      expiry: "Chủ nhật hàng tuần",
      bg: "https://images.unsplash.com/photo-1474962558142-9ca83af74bb7?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 3,
      tag: "Học sinh · Sinh viên",
      title: "Ưu đãi xe phố & xe gấp",
      desc: "Đồng giá chỉ từ 15.000 đ/giờ trải nghiệm",
      code: "STUDENT30",
      expiry: "HSD: 30/11/2026",
      bg: "https://images.unsplash.com/photo-1529651737248-dad5e287768e?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 4,
      tag: "Trợ lực điện E-Bike",
      title: "Giảm 15% đạp nhẹ tênh",
      desc: "Pin 60km vượt cầu Thủ Thiêm & Cầu Ba Son",
      code: "EBIKE15",
      expiry: "Áp dụng hôm nay",
      bg: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80",
    },
  ];

  const BIKE_CATEGORIES = [
    {
      id: 1,
      name: "Xe Thành Phố",
      sub: "City Bike",
      price: "Từ 15.000 đ/h",
      tag: "Giỏ xe & Dạo phố",
      typeId: 1,
      category: "self",
      image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 6,
      name: "Xe Trợ Lực Điện",
      sub: "E-Bike Thông Minh",
      price: "Từ 50.000 đ/h",
      tag: "Pin 60km · Leo dốc",
      typeId: 6,
      category: "electric",
      image: "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 2,
      name: "Xe Địa Hình (MTB)",
      sub: "Mountain Bike",
      price: "Từ 35.000 đ/h",
      tag: "Phuộc nhún · Bám đường",
      typeId: 2,
      category: "self",
      image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 3,
      name: "Đường Trường (Road)",
      sub: "Road Bike",
      price: "Từ 40.000 đ/h",
      tag: "Tốc độ · Lướt gió",
      typeId: 3,
      category: "self",
      image: "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 5,
      name: "Xe Đạp Gấp",
      sub: "Folding Bike",
      price: "Từ 20.000 đ/h",
      tag: "Bỏ cốp xe · Tàu Metro",
      typeId: 5,
      category: "self",
      image: "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=500&q=80",
    },
    {
      id: 8,
      name: "Xe Đạp Đôi (Tandem)",
      sub: "Couple Bike",
      price: "Từ 35.000 đ/h",
      tag: "2 chỗ · Cặp đôi ngắm cảnh",
      typeId: 8,
      category: "self",
      image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=500&q=80",
    },
  ];

  const CYCLING_ARTICLES = [
    {
      id: 1,
      title: "Top 5 cung đường đạp xe đón bình minh và hoàng hôn đẹp nhất TP.HCM",
      time: "5 phút đọc",
      date: "16/11/2026",
      tag: "Cẩm nang vi vu",
      image: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
      desc: "Từ cung đường ven sông Bến Bạch Đằng, Cầu Ba Son lộng gió đến đại lộ cây xanh Phú Mỹ Hưng.",
    },
    {
      id: 2,
      title: "Kinh nghiệm đạp xe đêm ngắm sông Sài Gòn và Landmark 81",
      time: "4 phút đọc",
      date: "14/11/2026",
      tag: "Trải nghiệm đô thị",
      image: "https://images.unsplash.com/photo-1508873696983-2df5703bc20d?auto=format&fit=crop&w=600&q=80",
      desc: "Những lưu ý quan trọng về đèn phản quang, tốc độ an toàn và các điểm dừng chân ngắm cảnh.",
    },
    {
      id: 3,
      title: "Lợi ích sức khỏe và mẹo đạp xe trợ lực điện đi làm mỗi ngày",
      time: "6 phút đọc",
      date: "12/11/2026",
      tag: "Sống xanh 2026",
      image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=600&q=80",
      desc: "Cách phối hợp nhịp nhàng giữa đạp cơ và mô-tơ trợ lực để đi làm nhẹ nhàng, tiết kiệm chi phí.",
    },
  ];

  const FAQS = [
    {
      q: "Tôi cần những giấy tờ gì để bắt đầu thuê xe?",
      a: "Bạn chỉ cần có tài khoản Bike Rental đã đăng ký số điện thoại và email. Toàn bộ thủ tục nhận và trả xe đều được thực hiện mô phỏng nhanh chóng trên ứng dụng mà không cần giữ lại giấy tờ tùy thân hay đặt cọc tiền mặt lớn.",
    },
    {
      q: "Thời gian thuê tối thiểu và cách tính cước như thế nào?",
      a: "Hệ thống áp dụng thời gian thuê tối thiểu là 1 giờ. Thời lượng thuê được làm tròn lên theo mốc giờ tiếp theo và đơn giá được chốt cố định (snapshot) tại thời điểm bạn đặt xe.",
    },
    {
      q: "Nếu tôi trả xe muộn hơn giờ dự kiến thì sao?",
      a: "Nếu trả xe sau thời gian kết thúc dự kiến, thời gian quá hạn sẽ được tính với phụ phí 120% đơn giá. Chi phí thực tế được tính toán minh bạch và hiển thị chi tiết khi bạn hoàn tất trả xe.",
    },
    {
      q: "Trợ lý AI giúp tôi chọn xe như thế nào?",
      a: "Trợ lý AI của Bike Rental sẽ phân tích mục đích chuyến đi (đi làm, dạo phố, thể thao, đi hai người...), thời lượng và ngân sách của bạn để đề xuất những mẫu xe tối ưu và phù hợp nhất từ kho xe tại trạm.",
    },
  ];

  const TESTIMONIALS = [
    {
      name: "Nguyễn Tuấn Anh",
      role: "Nhân viên văn phòng Q.1",
      station: "Trạm Bến Bạch Đằng, Q.1",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      bike: "Giant Escape 2 City Disc",
      comment:
        "Dịch vụ thuê xe rất tiện lợi, xe đời mới phanh đĩa êm ái, đạp nhẹ nhàng vòng quanh phố đi bộ. Đặt xe trên app chưa tới 1 phút là có xe ngay!",
    },
    {
      name: "Trần Minh Thảo",
      role: "Sinh viên ĐH RMIT",
      station: "Trạm Thảo Cầm Viên, Q.1",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80",
      bike: "Xe đạp đôi Asama Tandem",
      comment:
        "Rất thích tính năng AI tư vấn xe. Mình nhập muốn chở bạn gái đi dạo công viên, AI gợi ý ngay mẫu xe đạp đôi với ngân sách cực kỳ hợp lý.",
    },
    {
      name: "Lê Hoàng Nam",
      role: "Kỹ sư phần mềm",
      station: "Trạm Công viên Tao Đàn, Q.1",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      bike: "Trek Verve+ 2 E-Bike",
      comment:
        "Đơn giá chốt cố định rất minh bạch, giao diện mượt mà giống hệt Mioto. Thói quen đạp xe mỗi chiều sau giờ làm giúp mình thư giãn hơn rất nhiều.",
    },
    {
      name: "Chú Đặng Tuấn Hùng",
      role: "Cư dân Phú Mỹ Hưng",
      station: "Trạm Cầu Ánh Sao, Q.7",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
      bike: "Giant Talon 29 MTB",
      comment:
        "Gia đình tôi thuê 3 chiếc đạp dạo quanh Hồ Bán Nguyệt cuối tuần. Trạm nhận xe sạch sẽ, nhân viên hỗ trợ nhiệt tình, trả xe linh hoạt.",
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAF9" }}>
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
          {/* MIOTO-STYLE TOP NAVBAR */}
          <View style={styles.topNav}>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.navBrand}
              onPress={() => navigation.navigate("HomeTab")}
            >
              <View style={styles.navLogoIcon}>
                <Ionicons name="bicycle" size={18} color={colors.primary} />
              </View>
              <Text style={styles.navBrandText}>Bike Rental</Text>
            </TouchableOpacity>

            <View style={styles.navRight}>
              {width >= 768 && (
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
                </View>
              )}

              {token && user ? (
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.userProfilePill}
                  onPress={() => navigation.navigate("AccountTab")}
                >
                  <View style={styles.userAvatarSm}>
                    <Text style={styles.userAvatarSmText}>
                      {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                    </Text>
                  </View>
                  <Text style={styles.userGreetingText} numberOfLines={1}>
                    {user.full_name?.split(" ").slice(-1)[0] || "Tôi"}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={14}
                    color={colors.textSubtle}
                  />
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

          {/* MIOTO-STYLE HERO BANNER */}
          <View style={styles.heroOuter}>
            <ImageBackground
              source={{ uri: HERO_BG }}
              style={styles.heroBg}
              imageStyle={styles.heroBgImage}
              resizeMode="cover"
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

                {/* SEARCH BOX TABS */}
                <View
                  style={[
                    styles.searchTabsRow,
                    width < 768 && { width: "100%", alignSelf: "center", gap: 4 },
                  ]}
                >
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={[
                      styles.searchTab,
                      width < 768 && { flex: 1, paddingHorizontal: 6 },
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
                      width < 768 && { flex: 1, paddingHorizontal: 6 },
                      activeRentalTab === "electric" && styles.searchTabActive,
                    ]}
                    onPress={() => setActiveRentalTab("electric")}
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
                      numberOfLines={1}
                    >
                      {width < 400 ? "Trợ lực điện" : "Xe trợ lực điện"}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    accessibilityRole="button"
                    style={[
                      styles.searchTab,
                      width < 768 && { flex: 1, paddingHorizontal: 6 },
                      activeRentalTab === "ai" && styles.searchTabActive,
                    ]}
                    onPress={() => {
                      setActiveRentalTab("ai");
                      setIsAiChatOpen(true);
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
                      numberOfLines={1}
                    >
                      Tư vấn AI
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* MAIN SEARCH BOX */}
                <View style={styles.searchCard}>
                  <View
                    style={[
                      styles.searchInputsGrid,
                      !isDesktop && { flexDirection: "column", alignItems: "stretch", gap: 10 },
                    ]}
                  >
                    {/* FIELD 1: LOCATION */}
                    <TouchableOpacity
                      accessibilityRole="button"
                      style={[
                        styles.searchField,
                        !isDesktop && { minWidth: "100%", width: "100%", paddingHorizontal: 4 },
                      ]}
                      onPress={() => setIsLocationModalOpen(true)}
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
                          {selectedStationIndex === -1 ? "TP. Hồ Chí Minh" : currentStationName}
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-down"
                        size={18}
                        color="#64748B"
                      />
                    </TouchableOpacity>

                    {isDesktop ? (
                      <View style={styles.fieldDivider} />
                    ) : (
                      <View style={styles.fieldDividerHorizontal} />
                    )}

                    {/* FIELD 2: TIME */}
                    <TouchableOpacity
                      accessibilityRole="button"
                      style={[
                        styles.searchField,
                        !isDesktop && { minWidth: "100%", width: "100%", paddingHorizontal: 4 },
                      ]}
                      onPress={() => setIsTimeModalOpen(true)}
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
                          {rentalTimeDisplay}
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-down"
                        size={16}
                        color={colors.textSubtle}
                      />
                    </TouchableOpacity>

                    {/* SUBMIT BUTTON */}
                    <View
                      style={[
                        styles.searchButtonWrapper,
                        !isDesktop && { minWidth: "100%", width: "100%", marginTop: 4 },
                      ]}
                    >
                      <Button
                        title="Tìm xe đạp"
                        accessibilityLabel="Tìm xe đạp"
                        icon="search"
                        size="lg"
                        onPress={() =>
                          navigation.navigate("ModelsTab", {
                            category:
                              activeRentalTab === "electric"
                                ? "electric"
                                : "self",
                            selectedType:
                              activeRentalTab === "electric" ? 6 : undefined,
                            selectedStation:
                              selectedStationIndex >= 0 && stations.length > 0
                                ? stations[selectedStationIndex % stations.length]?.id
                                : undefined,
                          })
                        }
                        style={styles.searchSubmitBtn}
                      />
                    </View>
                  </View>
                </View>
              </View>
            </ImageBackground>
          </View>

          {/* AI PROMO BANNER */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => setIsAiChatOpen(true)}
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
                  Chat trực tiếp với AI để nhận gợi ý mẫu xe tối ưu nhất cho bạn
                </Text>
              </View>
            </View>
            <Button
              title="Nhờ AI chọn xe"
              size="sm"
              variant="secondary"
              onPress={() => setIsAiChatOpen(true)}
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>

          {/* PROMO CAROUSEL WITH REAL IMAGES (MIOTO STYLE) */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Chương trình ưu đãi</Text>
              <Text style={styles.sectionSubTitle}>Nhận ngay ưu đãi hấp dẫn cho chuyến vi vu tiếp theo của bạn</Text>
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
                activeOpacity={0.9}
                accessibilityRole="button"
                onPress={() => navigation.navigate("ModelsTab")}
                style={styles.promoCardContainer}
              >
                <ImageBackground
                  source={{ uri: promo.bg }}
                  style={styles.promoCardBg}
                  imageStyle={{ borderRadius: 20 }}
                  resizeMode="cover"
                >
                  <View style={styles.promoCardOverlay}>
                    <View style={styles.promoCardBadge}>
                      <Text style={styles.promoCardBadgeText}>{promo.tag}</Text>
                    </View>
                    <Text style={styles.promoCardTitle}>{promo.title}</Text>
                    <Text style={styles.promoCardDesc}>{promo.desc}</Text>

                    <View style={styles.promoCardFooter}>
                      <View style={styles.promoCodePill}>
                        <Ionicons name="copy-outline" size={12} color={colors.primary} />
                        <Text style={styles.promoCodeText}>{promo.code}</Text>
                      </View>
                      <Text style={styles.promoExpiryText}>{promo.expiry}</Text>
                    </View>
                  </View>
                </ImageBackground>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* 4 QUICK STATS */}
          <View style={[styles.statsRow, !isDesktop && styles.statsRowMobile]}>
            <Card style={[styles.statCard, !isDesktop && styles.statCardMobile]}>
              <Ionicons name="bicycle" size={22} color={colors.primary} />
              <Text style={styles.statNumber}>48+ Xe</Text>
              <Text style={styles.statLabel}>Sẵn sàng tại trạm</Text>
            </Card>
            <Card style={[styles.statCard, !isDesktop && styles.statCardMobile]}>
              <Ionicons name="location" size={22} color={colors.primary} />
              <Text style={styles.statNumber}>6 Trạm</Text>
              <Text style={styles.statLabel}>Trung tâm TP.HCM</Text>
            </Card>
            <Card style={[styles.statCard, !isDesktop && styles.statCardMobile]}>
              <Ionicons name="shield-checkmark" size={22} color={colors.primary} />
              <Text style={styles.statNumber}>100%</Text>
              <Text style={styles.statLabel}>Bảo dưỡng định kỳ</Text>
            </Card>
            <Card style={[styles.statCard, !isDesktop && styles.statCardMobile]}>
              <Ionicons name="leaf" size={22} color={colors.primary} />
              <Text style={styles.statNumber}>0g CO2</Text>
              <Text style={styles.statLabel}>Di chuyển xanh</Text>
            </Card>
          </View>

          {/* HOW IT WORKS (HƯỚNG DẪN 4 BƯỚC THUÊ XE) */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quy trình thuê xe đơn giản</Text>
          </View>

          <View style={styles.stepsContainer}>
            {[
              {
                step: "1",
                icon: "search-outline",
                title: "Chọn xe & trạm",
                desc: "Tìm mẫu xe yêu thích và chọn trạm nhận xe thuận tiện gần bạn nhất.",
              },
              {
                step: "2",
                icon: "calendar-outline",
                title: "Kiểm tra & đặt trước",
                desc: "Chọn giờ thuê, hệ thống kiểm tra lịch tức thì và snapshot cố định giá.",
              },
              {
                step: "3",
                icon: "bicycle-outline",
                title: "Nhận xe tại trạm",
                desc: "Đến trạm trong khung giờ, bấm nhận xe mô phỏng và bắt đầu chuyến đi.",
              },
              {
                step: "4",
                icon: "checkmark-circle-outline",
                title: "Trả xe & hoàn tất",
                desc: "Đưa xe về trạm, bấm trả xe và hoàn tất thanh toán mô phỏng minh bạch.",
              },
            ].map((item, idx) => (
              <Card key={idx} style={styles.stepCard}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>Bước {item.step}</Text>
                </View>
                <View style={styles.stepIconWrap}>
                  <Ionicons
                    name={item.icon as any}
                    size={26}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.stepTitle}>{item.title}</Text>
                <Text style={styles.stepDesc}>{item.desc}</Text>
              </Card>
            ))}
          </View>

          {/* VISUAL CATEGORIES (MIOTO STYLE) */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Dòng xe cho thuê theo nhu cầu</Text>
              <Text style={styles.sectionSubTitle}>Đa dạng lựa chọn từ xe dạo phố, thể thao tốc độ đến xe trợ lực điện cao cấp</Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => navigation.navigate("ModelsTab")}
            >
              <Text style={styles.seeAllText}>Tất cả ({types.length || 8} loại)</Text>
            </TouchableOpacity>
          </View>

          {/* 6 VISUAL CATEGORY PHOTO CARDS */}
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
                  { width: isDesktop ? "31.8%" : "48.2%" },
                ]}
              >
                <Image
                  source={{ uri: cat.image }}
                  style={styles.categoryCardImage}
                  resizeMode="cover"
                />
                <View style={styles.categoryCardContent}>
                  <View style={styles.categoryCardTag}>
                    <Text style={styles.categoryCardTagText}>{cat.tag}</Text>
                  </View>
                  <Text style={styles.categoryCardTitle}>{cat.name}</Text>
                  <Text style={styles.categoryCardSub}>{cat.sub}</Text>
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

          {/* FEATURED BIKES */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {activeRentalTab === "electric"
                ? "Xe trợ lực điện đời mới"
                : "Mẫu xe đạp nổi bật"}
            </Text>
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
                Xem tất cả ({displayedHomeModels.length} xe)
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.gridContainer}>
            {displayedHomeModels.slice(0, 6).map((model) => (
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

          {/* PARTNER / OWNER & BUSINESS BANNER */}
          <TouchableOpacity
            activeOpacity={0.92}
            accessibilityRole="button"
            onPress={() => navigation.navigate("Partner")}
            style={styles.partnerCtaCard}
          >
            <View style={styles.partnerCtaContent}>
              <View style={styles.partnerCtaBadge}>
                <Ionicons name="briefcase" size={14} color={colors.primary} />
                <Text style={styles.partnerCtaBadgeText}>Dành cho chủ xe & doanh nghiệp</Text>
              </View>
              <Text style={styles.partnerCtaTitle}>
                Đăng ký cho thuê xe đạp hoặc mở điểm trạm mới
              </Text>
              <Text style={styles.partnerCtaDesc}>
                Bạn có xe đạp nhàn rỗi muốn ký gửi tăng thu nhập 2-5tr/tháng, hay doanh nghiệp có sảnh/mặt bằng muốn nhận chia sẻ 15-25% doanh thu hàng tuần? Lắp đặt trụ khóa QR và bảo hiểm 100% miễn phí.
              </Text>
              <View style={styles.partnerCtaBtn}>
                <Text style={styles.partnerCtaBtnText}>Đăng ký hợp tác ngay</Text>
                <Ionicons name="arrow-forward" size={15} color={colors.white} style={{ marginLeft: 6 }} />
              </View>
            </View>
          </TouchableOpacity>

          {/* GREEN IMPACT BANNER */}
          <View style={styles.greenImpactBanner}>
            <View style={styles.greenImpactContent}>
              <View style={styles.greenImpactTag}>
                <Ionicons name="planet" size={16} color={colors.primary} />
                <Text style={styles.greenImpactTagText}>Vì một đô thị không khói bụi</Text>
              </View>
              <Text style={styles.greenImpactHeading}>
                Mỗi vòng đạp là một hành động bảo vệ môi trường
              </Text>
              <Text style={styles.greenImpactDesc}>
                Đạp xe không chỉ giúp bạn rèn luyện sức khỏe, giảm căng thẳng mà còn góp phần giảm thiểu ùn tắc giao thông và khí thải carbon cho thành phố.
              </Text>
              <View style={styles.greenImpactStatsRow}>
                <View style={styles.greenStatItem}>
                  <Text style={styles.greenStatNum}>300+</Text>
                  <Text style={styles.greenStatLabel}>Kcal đốt cháy/giờ</Text>
                </View>
                <View style={styles.greenStatItem}>
                  <Text style={styles.greenStatNum}>0%</Text>
                  <Text style={styles.greenStatLabel}>Khí thải độc hại</Text>
                </View>
                <View style={styles.greenStatItem}>
                  <Text style={styles.greenStatNum}>80%</Text>
                  <Text style={styles.greenStatLabel}>Tiết kiệm chi phí</Text>
                </View>
              </View>
            </View>
          </View>

          {/* VALUE PROPOSITIONS WITH REAL PHOTOS (MIOTO STYLE) */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Ưu điểm vượt trội của Bike Rental</Text>
              <Text style={styles.sectionSubTitle}>Trải nghiệm thuê xe đạp công nghệ hiện đại, tiện lợi và an tâm tuyệt đối</Text>
            </View>
          </View>

          <View style={styles.valuePropsGrid}>
            {[
              {
                icon: "bicycle",
                title: "Đa dạng dòng xe đời mới",
                desc: "Hơn 48+ mẫu xe từ dạo phố, thể thao đường trường đến xe trợ lực điện cao cấp, bảo dưỡng 100% trước mỗi chuyến đi.",
                image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=400&q=80",
              },
              {
                icon: "qr-code",
                title: "Nhận xe QR chỉ trong 30 giây",
                desc: "Đặt trước trên ứng dụng, đến trạm quét mã mở khóa thông minh ngay tại dock mà không cần giữ lại CCCD gốc hay cọc tiền mặt.",
                image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=400&q=80",
              },
              {
                icon: "pricetags",
                title: "Giá niêm yết snapshot minh bạch",
                desc: "Đơn giá cố định từ 15k/h khi đặt xe, không phát sinh phụ phí ẩn, không tăng giá cuối tuần hay giờ cao điểm.",
                image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=400&q=80",
              },
              {
                icon: "shield-checkmark",
                title: "Bảo hiểm chuyến đi & Cứu hộ 24/7",
                desc: "Trang bị sẵn mũ bảo hiểm đạt chuẩn, tích hợp gói bảo hiểm tai nạn và đội ngũ hỗ trợ kỹ thuật lưu động toàn TP.HCM.",
                image: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80",
              },
            ].map((vp, idx) => (
              <Card key={idx} style={styles.valuePropCard}>
                <View style={styles.valuePropImageWrap}>
                  <Image
                    source={{ uri: vp.image }}
                    style={styles.valuePropImage}
                    resizeMode="cover"
                  />
                  <View style={styles.valuePropIconOverlay}>
                    <Ionicons name={vp.icon as any} size={20} color={colors.white} />
                  </View>
                </View>
                <View style={{ padding: 14 }}>
                  <Text style={styles.valuePropTitle}>{vp.title}</Text>
                  <Text style={styles.valuePropDesc}>{vp.desc}</Text>
                </View>
              </Card>
            ))}
          </View>

          {/* CUSTOMER TESTIMONIALS (MIOTO REVIEWS WITH REAL PHOTOS) */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Khách hàng nói gì về Bike Rental?</Text>
              <Text style={styles.sectionSubTitle}>Hơn 12.000+ chuyến đi hạnh phúc đã được thực hiện khắp nẻo đường Sài Gòn</Text>
            </View>
          </View>

          <View style={styles.testimonialsGrid}>
            {TESTIMONIALS.map((item, idx) => (
              <Card key={idx} style={styles.testimonialCard}>
                <View style={styles.testimonialHeader}>
                  <Image
                    source={{ uri: item.avatar }}
                    style={styles.testimonialAvatarImage}
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.testimonialName}>{item.name}</Text>
                    <Text style={styles.testimonialStation}>{item.role} · {item.station}</Text>
                    <View style={styles.bikeRentedBadge}>
                      <Ionicons name="bicycle" size={11} color={colors.primary} />
                      <Text style={styles.bikeRentedBadgeText}>Xe đã thuê: {item.bike}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Ionicons key={s} name="star" size={14} color="#F59E0B" />
                  ))}
                  <Text style={styles.starsScoreText}>5.0 · Rất hài lòng</Text>
                </View>
                <Text style={styles.testimonialComment}>"{item.comment}"</Text>
              </Card>
            ))}
          </View>

          {/* CYCLING ARTICLES & TRAVEL GUIDES (MIOTO BLOG STYLE) */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Cẩm nang vi vu xe đạp Sài Gòn</Text>
              <Text style={styles.sectionSubTitle}>Khám phá những cung đường đẹp, mẹo đạp xe an toàn và phong cách sống xanh</Text>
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
                  { width: isDesktop ? "31.8%" : "100%" },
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
                    <Text style={styles.articleMetaText}>{article.date} · {article.time}</Text>
                  </View>
                  <Text style={styles.articleTitle} numberOfLines={2}>
                    {article.title}
                  </Text>
                  <Text style={styles.articleDesc} numberOfLines={2}>
                    {article.desc}
                  </Text>
                  <View style={styles.articleReadMore}>
                    <Text style={styles.articleReadMoreText}>Khám phá ngay</Text>
                    <Ionicons name="arrow-forward" size={13} color={colors.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* FAQ SECTION */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Câu hỏi thường gặp</Text>
              <Text style={styles.sectionSubTitle}>Giải đáp mọi thắc mắc về quy trình thuê, biểu phí và hỗ trợ kỹ thuật</Text>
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
                      size={18}
                      color={colors.primary}
                    />
                  </View>
                  {isExpanded && (
                    <Text style={styles.faqAnswerText}>{faq.a}</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* MOBILE APP DOWNLOAD SHOWCASE BANNER (MIOTO STYLE) */}
          <View style={styles.appDownloadBanner}>
            <View style={styles.appDownloadLeft}>
              <View style={styles.appDownloadBadge}>
                <Ionicons name="phone-portrait" size={14} color={colors.primary} />
                <Text style={styles.appDownloadBadgeText}>Ứng dụng di động 2026</Text>
              </View>
              <Text style={styles.appDownloadTitle}>
                Đặt và mở khóa xe đạp trên ứng dụng Bike Rental
              </Text>
              <Text style={styles.appDownloadSubtitle}>
                Mở khóa xe bằng mã QR chỉ với một chạm, theo dõi trực tiếp quãng đường, lượng calo tiêu thụ và nhận ưu đãi dành riêng cho bạn trên điện thoại.
              </Text>

              <View style={styles.appDownloadFeatures}>
                <View style={styles.appFeatureItem}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                  <Text style={styles.appFeatureText}>Quét mã QR nhận xe trong 30 giây</Text>
                </View>
                <View style={styles.appFeatureItem}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                  <Text style={styles.appFeatureText}>Đo lường chỉ số sức khỏe & giảm thiểu CO2</Text>
                </View>
                <View style={styles.appFeatureItem}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                  <Text style={styles.appFeatureText}>Thanh toán mô phỏng MoMo, VNPay, VietQR tiện lợi</Text>
                </View>
              </View>

              <View style={styles.appButtonsRow}>
                <View style={styles.storeButton}>
                  <Ionicons name="logo-apple" size={20} color={colors.white} />
                  <View style={{ marginLeft: 8 }}>
                    <Text style={styles.storeSubText}>Tải trên</Text>
                    <Text style={styles.storeMainText}>App Store</Text>
                  </View>
                </View>

                <View style={styles.storeButton}>
                  <Ionicons name="logo-google-playstore" size={18} color={colors.white} />
                  <View style={{ marginLeft: 8 }}>
                    <Text style={styles.storeSubText}>Khám phá tại</Text>
                    <Text style={styles.storeMainText}>Google Play</Text>
                  </View>
                </View>
              </View>
            </View>

            {isDesktop && (
              <View style={styles.appDownloadRight}>
                <Image
                  source={{
                    uri: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=500&q=80",
                  }}
                  style={styles.appMockupImage}
                  resizeMode="cover"
                />
              </View>
            )}
          </View>

          {/* MIOTO-STYLE PARTNER BANNER */}
          <View style={styles.partnerBannerCard}>
            <ImageBackground
              source={{ uri: HERO_BG }}
              style={styles.partnerBannerBg}
              imageStyle={{ borderRadius: 20 }}
              resizeMode="cover"
            >
              <View style={styles.partnerBannerOverlay}>
                <View style={styles.partnerBannerContent}>
                  <View style={styles.partnerTag}>
                    <Text style={styles.partnerTagText}>Đối tác điểm trạm & chủ xe</Text>
                  </View>
                  <Text style={styles.partnerBannerTitle}>
                    Hợp tác mở điểm trạm & ký gửi xe đạp cùng Bike Rental
                  </Text>
                  <Text style={styles.partnerBannerDesc}>
                    Bike Rental hỗ trợ 100% chi phí lắp đặt trụ khóa thông minh QR và bảo hiểm phương tiện. Tận dụng mặt bằng quán cafe, khách sạn, toà nhà để nhận chia sẻ 15-25% doanh thu hàng tháng.
                  </Text>
                  <View style={styles.partnerBtnRow}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      style={styles.partnerActionBtn}
                      onPress={() => navigation.navigate("Partner")}
                    >
                      <Text style={styles.partnerActionBtnText}>Đăng ký hợp tác ngay</Text>
                      <Ionicons
                        name="arrow-forward"
                        size={16}
                        color={colors.white}
                        style={{ marginLeft: 6 }}
                      />
                    </TouchableOpacity>
                    <Text style={styles.partnerHotlineText}>
                      Hotline: 1900 6868 (07:00 - 22:00)
                    </Text>
                  </View>
                </View>
              </View>
            </ImageBackground>
          </View>

          {/* FULL PROFESSIONAL WEBSITE FOOTER (MIOTO STYLE) */}
          <View style={styles.footerContainer}>
            <View style={styles.footerTop}>
              {/* COLUMN 1: CORPORATE INFO */}
              <View style={styles.footerBrand}>
                <View style={styles.footerBrandRow}>
                  <View style={styles.footerLogoBadge}>
                    <Ionicons name="bicycle" size={22} color={colors.primary} />
                  </View>
                  <Text style={styles.footerBrandName}>Bike Rental</Text>
                </View>
                <Text style={styles.footerLegalName}>
                  Công ty TNHH Dịch vụ Vận tải Xanh Bike Rental Việt Nam
                </Text>
                <Text style={styles.footerBrandDesc}>
                  Nền tảng chia sẻ xe đạp công cộng & xe trợ lực điện thông minh hàng đầu TP. Hồ Chí Minh. Tiên phong giải pháp giao thông xanh, giảm phát thải carbon và nâng cao sức khỏe cộng đồng.
                </Text>
                <Text style={styles.footerDetailText}>
                  Trụ sở chính: Tòa nhà Green Tower, Đường Tôn Đức Thắng, Phường Bến Nghé, Quận 1, TP.HCM
                </Text>
                <Text style={styles.footerDetailText}>
                  Hotline CSKH: <Text style={{ fontWeight: "700", color: colors.primary }}>1900 6868</Text> (07:00 - 22:00)
                </Text>
                <Text style={styles.footerDetailText}>
                  Email hỗ trợ: <Text style={{ fontWeight: "600" }}>hotro@bikerental.vn</Text>
                </Text>
              </View>

              {/* COLUMN 2, 3, 4: LINKS & CERTS */}
              <View style={styles.footerLinksGrid}>
                <View style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>Dịch vụ & Bảng giá</Text>
                  <TouchableOpacity onPress={() => navigation.navigate("ModelsTab")}><Text style={styles.footerLink}>Bảng giá thuê xe 2026</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate("StationsTab")}><Text style={styles.footerLink}>Hệ thống 6 trạm TP.HCM</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate("ModelsTab", { category: "electric" })}><Text style={styles.footerLink}>Dòng xe trợ lực điện E-Bike</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate("ModelsTab", { selectedType: 8 })}><Text style={styles.footerLink}>Xe đạp đôi dạo phố</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate("ModelsTab")}><Text style={styles.footerLink}>Gói thuê 4 giờ tiết kiệm</Text></TouchableOpacity>
                </View>

                <View style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>Chính sách & Quy định</Text>
                  <Text style={styles.footerLink}>Quy chế hoạt động ứng dụng</Text>
                  <Text style={styles.footerLink}>Chính sách bảo mật thông tin</Text>
                  <Text style={styles.footerLink}>Quy định nhận và trả xe</Text>
                  <Text style={styles.footerLink}>Biểu phí trả xe trễ hạn</Text>
                  <Text style={styles.footerLink}>Chính sách giải quyết sự cố</Text>
                </View>

                <View style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>Đối tác & Tuyển dụng</Text>
                  <TouchableOpacity onPress={() => navigation.navigate("Partner")}><Text style={styles.footerLink}>Đăng ký cho thuê xe cá nhân</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate("Partner")}><Text style={styles.footerLink}>Doanh nghiệp mở điểm trạm</Text></TouchableOpacity>
                  <Text style={styles.footerLink}>Cơ hội nghề nghiệp</Text>
                  <Text style={styles.footerLink}>Đóng góp sáng kiến xanh</Text>
                  <Text style={styles.footerLink}>Liên hệ hợp tác truyền thông</Text>
                </View>

                <View style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>Phương thức thanh toán</Text>
                  <View style={styles.paymentBadgesRow}>
                    <View style={styles.paymentBadge}><Text style={styles.paymentBadgeText}>MoMo</Text></View>
                    <View style={styles.paymentBadge}><Text style={styles.paymentBadgeText}>VNPay</Text></View>
                    <View style={styles.paymentBadge}><Text style={styles.paymentBadgeText}>VietQR</Text></View>
                    <View style={styles.paymentBadge}><Text style={styles.paymentBadgeText}>Visa</Text></View>
                  </View>

                  <Text style={[styles.footerColTitle, { marginTop: 14 }]}>Chứng nhận tin cậy</Text>
                  <View style={styles.ministryBadge}>
                    <Ionicons name="shield-checkmark" size={14} color="#00A550" />
                    <Text style={styles.ministryBadgeText}>Đã thông báo Bộ Công Thương</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.footerDivider} />

            <View style={styles.footerBottom}>
              <Text style={styles.footerCopyright}>
                © 2026 Bike Rental Inc. Nền tảng cho thuê xe đạp công cộng và xe trợ lực điện thông minh số 1 TP. Hồ Chí Minh.
              </Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* FLOATING AI CHAT LAUNCHER BUTTON */}
      {!isAiChatOpen && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Mở trợ lý AI"
          style={styles.floatingAiButton}
          onPress={() => setIsAiChatOpen(true)}
          activeOpacity={0.88}
        >
          <Ionicons name="sparkles" size={18} color={colors.white} />
          <Text style={styles.floatingAiText}>Trợ lý AI</Text>
        </TouchableOpacity>
      )}

      {/* FLOATING AI CHAT BOX WIDGET */}
      <AiChatBox
        isOpen={isAiChatOpen}
        onClose={() => setIsAiChatOpen(false)}
        mode="floating"
      />

      {/* MIOTO-STYLE MODAL 1: TÌM KIẾM ĐỊA ĐIỂM & NHU CẦU */}
      <Modal
        visible={isLocationModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLocationModalOpen(false)}
      >
        <View style={styles.miotoModalBackdrop}>
          <View style={styles.miotoSearchModalCard}>
            {/* HEADER */}
            <View style={styles.miotoModalHeader}>
              <Text style={styles.miotoModalTitle}>Tìm kiếm</Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setIsLocationModalOpen(false)}
                style={styles.miotoModalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 520 }} showsVerticalScrollIndicator={false}>
              {/* 1. LOCATION DROPDOWN */}
              <View style={styles.miotoSectionBlock}>
                <View style={styles.miotoSectionLabelRow}>
                  <Ionicons name="location" size={17} color="#0F172A" />
                  <Text style={styles.miotoSectionLabel}>Địa điểm</Text>
                </View>
                <TouchableOpacity
                  style={styles.miotoSelectTrigger}
                  onPress={() => setIsStationPickerDropdownOpen(!isStationPickerDropdownOpen)}
                >
                  <Text style={styles.miotoSelectTriggerText}>{currentStationName}</Text>
                  <Ionicons
                    name={isStationPickerDropdownOpen ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {isStationPickerDropdownOpen && (
                  <View style={styles.miotoDropdownList}>
                    <TouchableOpacity
                      style={[
                        styles.miotoDropdownItem,
                        selectedStationIndex === -1 && styles.miotoDropdownItemActive,
                      ]}
                      onPress={() => {
                        setSelectedStationIndex(-1);
                        setIsStationPickerDropdownOpen(false);
                      }}
                    >
                      <Ionicons
                        name="business"
                        size={16}
                        color={selectedStationIndex === -1 ? colors.primary : "#64748B"}
                      />
                      <Text
                        style={[
                          styles.miotoDropdownItemText,
                          selectedStationIndex === -1 && styles.miotoDropdownItemTextActive,
                        ]}
                      >
                        TP. Hồ Chí Minh (Tất cả trạm)
                      </Text>
                    </TouchableOpacity>

                    {stations.map((st, idx) => (
                      <TouchableOpacity
                        key={st.id}
                        style={[
                          styles.miotoDropdownItem,
                          selectedStationIndex === idx && styles.miotoDropdownItemActive,
                        ]}
                        onPress={() => {
                          setSelectedStationIndex(idx);
                          setIsStationPickerDropdownOpen(false);
                        }}
                      >
                        <Ionicons
                          name="location-sharp"
                          size={16}
                          color={selectedStationIndex === idx ? colors.primary : "#64748B"}
                        />
                        <Text
                          style={[
                            styles.miotoDropdownItemText,
                            selectedStationIndex === idx && styles.miotoDropdownItemTextActive,
                          ]}
                        >
                          {st.name} ({st.address.includes("Quận 1") ? "Quận 1" : st.address.includes("Quận 4") ? "Quận 4" : st.address.includes("Quận 7") ? "Quận 7" : "Gò Vấp"})
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.miotoModalDivider} />

              {/* 2. THEO NHU CẦU */}
              <View style={styles.miotoSectionBlock}>
                <View style={styles.miotoSectionLabelRow}>
                  <Ionicons name="bicycle" size={17} color="#0F172A" />
                  <Text style={styles.miotoSectionLabel}>Theo nhu cầu</Text>
                </View>
                <View style={styles.miotoChipsWrap}>
                  {[
                    { id: "ghế trẻ em", label: "Ghế trẻ em", isHot: true, icon: "happy-outline" },
                    { id: "dạo phố", label: "Di chuyển mở rộng", isHot: true, icon: "map-outline" },
                    { id: "lái mới", label: "Lái mới", icon: "shield-checkmark-outline" },
                    { id: "công việc", label: "Công việc, đi lại", icon: "briefcase-outline" },
                    { id: "gia đình", label: "Gia đình", icon: "people-outline" },
                    { id: "cắm trại", label: "Cắm trại, chở đồ", icon: "bonfire-outline" },
                    { id: "nhóm bạn", label: "Nhóm bạn", icon: "people-circle-outline" },
                    { id: "cặp đôi", label: "Tiếp khách, dự tiệc", icon: "wine-outline" },
                  ].map((chip) => {
                    const isSelected = selectedDemand === chip.id;
                    return (
                      <TouchableOpacity
                        key={chip.id}
                        style={[
                          styles.miotoChip,
                          isSelected && styles.miotoChipActive,
                        ]}
                        onPress={() => setSelectedDemand(isSelected ? null : chip.id)}
                      >
                        {chip.isHot && (
                          <View style={styles.hotBadge}>
                            <Text style={styles.hotBadgeText}>HOT</Text>
                          </View>
                        )}
                        {chip.icon && (
                          <Ionicons
                            name={chip.icon as any}
                            size={14}
                            color={isSelected ? colors.primary : "#64748B"}
                            style={{ marginRight: 4 }}
                          />
                        )}
                        <Text
                          style={[
                            styles.miotoChipText,
                            isSelected && styles.miotoChipTextActive,
                          ]}
                        >
                          {chip.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.miotoModalDivider} />

              {/* 3. THEO XU HƯỚNG */}
              <View style={styles.miotoSectionBlock}>
                <View style={styles.miotoSectionLabelRow}>
                  <Ionicons name="trending-up" size={17} color="#0F172A" />
                  <Text style={styles.miotoSectionLabel}>Theo xu hướng</Text>
                </View>
                <View style={styles.miotoChipsWrap}>
                  {[
                    { id: "xe điện", icon: "flash-outline", label: "Xe điện" },
                    { id: "xe hybrid", icon: "git-merge-outline", label: "Xe hybrid" },
                    { id: "xe thể thao", icon: "speedometer-outline", label: "Xe thể thao" },
                  ].map((chip) => {
                    const isSelected = selectedTrend === chip.id;
                    return (
                      <TouchableOpacity
                        key={chip.id}
                        style={[
                          styles.miotoChip,
                          isSelected && styles.miotoChipActive,
                        ]}
                        onPress={() => setSelectedTrend(isSelected ? null : chip.id)}
                      >
                        <Ionicons
                          name={chip.icon as any}
                          size={14}
                          color={isSelected ? colors.primary : "#64748B"}
                          style={{ marginRight: 4 }}
                        />
                        <Text
                          style={[
                            styles.miotoChipText,
                            isSelected && styles.miotoChipTextActive,
                          ]}
                        >
                          {chip.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.miotoModalDivider} />

              {/* 4. THEO NGÂN SÁCH */}
              <View style={styles.miotoSectionBlock}>
                <View style={styles.miotoSectionLabelRow}>
                  <Ionicons name="wallet-outline" size={17} color="#0F172A" />
                  <Text style={styles.miotoSectionLabel}>Theo ngân sách</Text>
                </View>
                <View style={styles.miotoChipsWrap}>
                  {[
                    { id: "giá rẻ", label: "Giá rẻ" },
                    { id: "tiết kiệm", label: "Tiết kiệm" },
                  ].map((chip) => {
                    const isSelected = selectedBudget === chip.id;
                    return (
                      <TouchableOpacity
                        key={chip.id}
                        style={[
                          styles.miotoChip,
                          isSelected && styles.miotoChipActive,
                        ]}
                        onPress={() => setSelectedBudget(isSelected ? null : chip.id)}
                      >
                        <Ionicons
                          name="pricetag-outline"
                          size={13}
                          color={isSelected ? colors.primary : "#64748B"}
                          style={{ marginRight: 4 }}
                        />
                        <Text
                          style={[
                            styles.miotoChipText,
                            isSelected && styles.miotoChipTextActive,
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

            {/* FOOTER ACTIONS */}
            <View style={styles.miotoModalFooter}>
              <TouchableOpacity
                style={styles.miotoSubmitBtn}
                onPress={handleApplyLocationSearch}
              >
                <Text style={styles.miotoSubmitBtnText}>Tìm xe</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MIOTO-STYLE MODAL 2: THỜI GIAN THUÊ XE */}
      <Modal
        visible={isTimeModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsTimeModalOpen(false)}
      >
        <View style={styles.miotoModalBackdrop}>
          <View style={styles.miotoTimeModalCard}>
            {/* HEADER */}
            <View style={styles.miotoModalHeader}>
              <Text style={styles.miotoModalTitle}>Thời gian</Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setIsTimeModalOpen(false)}
                style={styles.miotoModalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* TABS: THUÊ NGÀY / THUÊ GIỜ */}
            <View style={styles.miotoTimeTabsRow}>
              <TouchableOpacity
                style={[
                  styles.miotoTimeTab,
                  timeRentalMode === "day" && styles.miotoTimeTabActive,
                ]}
                onPress={() => {
                  setTimeRentalMode("day");
                  if (calEndDay <= calStartDay) setCalEndDay(calStartDay + 1);
                }}
              >
                <Text
                  style={[
                    styles.miotoTimeTabText,
                    timeRentalMode === "day" && styles.miotoTimeTabTextActive,
                  ]}
                >
                  Thuê ngày
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.miotoTimeTab,
                  timeRentalMode === "hour" && styles.miotoTimeTabActive,
                ]}
                onPress={() => {
                  setTimeRentalMode("hour");
                  setCalEndDay(calStartDay);
                }}
              >
                <Text
                  style={[
                    styles.miotoTimeTabText,
                    timeRentalMode === "hour" && styles.miotoTimeTabTextActive,
                  ]}
                >
                  Thuê giờ
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 520 }} showsVerticalScrollIndicator={false}>
              {/* CALENDAR SECTION */}
              <View style={styles.miotoCalendarWrapper}>
                {/* MONTH HEADER */}
                <View style={styles.miotoMonthHeader}>
                  <TouchableOpacity
                    style={styles.monthNavBtn}
                    disabled={!isDesktop && mobileViewMonth === 11}
                    onPress={() => {
                      if (!isDesktop) setMobileViewMonth(11);
                    }}
                  >
                    <Ionicons
                      name="chevron-back"
                      size={16}
                      color={!isDesktop && mobileViewMonth === 11 ? "#CBD5E1" : "#0F172A"}
                    />
                  </TouchableOpacity>

                  <View style={styles.monthHeaderTitlesRow}>
                    {isDesktop ? (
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
                    disabled={!isDesktop && mobileViewMonth === 12}
                    onPress={() => {
                      if (!isDesktop) setMobileViewMonth(12);
                    }}
                  >
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={!isDesktop && mobileViewMonth === 12 ? "#CBD5E1" : "#0F172A"}
                    />
                  </TouchableOpacity>
                </View>

                {/* DUAL CALENDARS */}
                <View style={[styles.dualCalendarContainer, !isDesktop && styles.singleCalendarContainer]}>
                  {/* MONTH 1: THÁNG 11 */}
                  {(isDesktop || mobileViewMonth === 11) && (
                    <View style={[styles.monthColumn, !isDesktop && { width: "100%" }]}>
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
                            timeRentalMode === "day" && val > startVal && val < endVal;
                          const isPast = day < 17;
                          const isHoliday = day === 24;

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
                                    isHoliday && !isStart && !isEnd && styles.dayNumberHoliday,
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

                  {/* MONTH 2: THÁNG 12 */}
                  {(isDesktop || mobileViewMonth === 12) && (
                    <View style={[styles.monthColumn, !isDesktop && { width: "100%" }]}>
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
                            timeRentalMode === "day" && val > startVal && val < endVal;
                          const isHoliday = day === 24 || day === 25;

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
                                    isHoliday && !isStart && !isEnd && styles.dayNumberHoliday,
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

                {/* HOLIDAY NOTES */}
                <View style={styles.holidayNotesRow}>
                  <Text style={styles.holidayNoteItem}>• 24/11: Ngày Văn Hóa Việt Nam</Text>
                  <Text style={styles.holidayNoteItem}>• 24/12: Lễ Giáng sinh</Text>
                  <Text style={styles.holidayNoteItem}>• 25/12: Lễ Giáng sinh</Text>
                </View>
              </View>

              {/* TIME DROPDOWNS ROW */}
              <View style={styles.timeDropdownsContainer}>
                {/* PICKUP HOUR */}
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
                    <Ionicons name="chevron-down" size={16} color="#64748B" />
                  </TouchableOpacity>

                  {isPickupHourDropdownOpen && (
                    <View style={styles.hoursDropdownList}>
                      {[
                        "06:00",
                        "07:00",
                        "08:00",
                        "09:00",
                        "10:00",
                        "11:00",
                        "12:00",
                        "13:00",
                        "14:00",
                        "15:00",
                        "16:00",
                        "17:00",
                        "18:00",
                        "19:00",
                        "20:00",
                        "21:00",
                        "22:00",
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

                {/* ARROW */}
                <View style={styles.timeArrowCircle}>
                  <Ionicons name="arrow-forward" size={16} color="#94A3B8" />
                </View>

                {/* RETURN HOUR */}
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
                    <Ionicons name="chevron-down" size={16} color="#64748B" />
                  </TouchableOpacity>

                  {isReturnHourDropdownOpen && (
                    <View style={styles.hoursDropdownList}>
                      {[
                        "06:00",
                        "07:00",
                        "08:00",
                        "09:00",
                        "10:00",
                        "11:00",
                        "12:00",
                        "13:00",
                        "14:00",
                        "15:00",
                        "16:00",
                        "17:00",
                        "18:00",
                        "19:00",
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

            {/* BOTTOM FOOTER */}
            <View style={styles.miotoTimeFooter}>
              <View style={styles.timeSummaryLeft}>
                <Text style={styles.timeSummaryDate}>{getSummaryText()}</Text>
                <Text style={styles.timeSummaryDuration}>
                  Thời gian thuê:{" "}
                  <Text style={{ color: colors.primary, fontWeight: "700" }}>
                    {getDurationText()}
                  </Text>
                </Text>
              </View>

              <TouchableOpacity
                accessibilityRole="button"
                style={styles.miotoTimeContinueBtn}
                onPress={handleApplyTimeSelection}
              >
                <Text style={styles.miotoTimeContinueBtnText}>Tiếp tục</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingAiButton: {
    position: "absolute",
    bottom: 24,
    right: 20,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 9998,
    gap: 6,
  },
  floatingAiText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.white,
  },
  scrollContainer: {
    paddingBottom: 40,
  },
  contentWrapper: {
    width: "100%",
  },
  topNav: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.07)",
    marginBottom: 12,
  },
  navBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navLogoIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  navBrandText: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.primary,
  },
  navRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  navDesktopLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginRight: 8,
  },
  navLinkItem: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  navLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  authButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  registerNavBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  registerNavText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  loginNavBtn: {
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.text,
    backgroundColor: colors.white,
  },
  loginNavText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  userProfilePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  userAvatarSm: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatarSmText: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.white,
  },
  userGreetingText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    maxWidth: 90,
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
    resizeMode: "cover",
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
    fontWeight: "700",
    color: colors.white,
    textAlign: "center",
    lineHeight: 40,
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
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
    alignSelf: "flex-start",
    marginBottom: -1,
    zIndex: 10,
    gap: 6,
    maxWidth: 960,
  },
  searchTab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 20,
    paddingVertical: 12,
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
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "500",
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
  fieldDividerHorizontal: {
    width: "100%",
    height: 1,
    backgroundColor: "#EAEFEA",
    marginVertical: 4,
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
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  aiPromoLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  aiPromoIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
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
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
  },
  sectionSubTitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    maxWidth: 700,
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
  promoCardContainer: {
    width: 280,
    height: 180,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  promoCardBg: {
    width: "100%",
    height: "100%",
  },
  promoCardOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    padding: 16,
    justifyContent: "space-between",
  },
  promoCardBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  promoCardBadgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "600",
  },
  promoCardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.white,
    marginTop: 4,
  },
  promoCardDesc: {
    fontSize: 12,
    color: "#E2E8F0",
    marginTop: 2,
    lineHeight: 16,
  },
  promoCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    paddingTop: 8,
  },
  promoCodePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  promoCodeText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.primary,
  },
  promoExpiryText: {
    fontSize: 10,
    color: "#CBD5E1",
    fontWeight: "500",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  categoryCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    overflow: "hidden",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  categoryCardImage: {
    width: "100%",
    height: 110,
  },
  categoryCardContent: {
    padding: 12,
  },
  categoryCardTag: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  categoryCardTagText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: "700",
  },
  categoryCardTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.text,
  },
  categoryCardSub: {
    fontSize: 11,
    color: colors.textSubtle,
    marginTop: 1,
  },
  categoryCardPrice: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  statsRowMobile: {
    flexWrap: "wrap",
    justifyContent: "space-between",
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
  statCardMobile: {
    flex: 0,
    width: "48.2%",
    marginBottom: 10,
  },
  partnerCtaCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 20,
    backgroundColor: "#F0FDF4",
    borderWidth: 1.5,
    borderColor: "#BBF7D0",
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  partnerCtaContent: {},
  partnerCtaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  partnerCtaBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.primary,
  },
  partnerCtaTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 24,
  },
  partnerCtaDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 14,
  },
  partnerCtaBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  partnerCtaBtnText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "800",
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
  stepsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  stepCard: {
    width: "48.5%",
    padding: 18,
    borderRadius: 20,
    marginBottom: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#EAEFEA",
  },
  stepBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  stepBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.primary,
  },
  stepIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLighter,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  stepDesc: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
    marginTop: 4,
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
    gap: 16,
    justifyContent: "flex-start",
    paddingHorizontal: 16,
  },
  greenImpactBanner: {
    marginHorizontal: 16,
    marginVertical: 20,
    borderRadius: 22,
    backgroundColor: "#E8F7EE",
    borderWidth: 1,
    borderColor: "#C6ECD4",
    padding: 22,
  },
  greenImpactContent: {},
  greenImpactTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 10,
    gap: 6,
  },
  greenImpactTagText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  greenImpactHeading: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 26,
  },
  greenImpactDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
    marginTop: 6,
  },
  greenImpactStatsRow: {
    flexDirection: "row",
    marginTop: 16,
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 165, 80, 0.15)",
    paddingTop: 14,
  },
  greenStatItem: {
    flex: 1,
  },
  greenStatNum: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.primary,
  },
  greenStatLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  valuePropsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  valuePropCard: {
    width: "48.5%",
    padding: 0,
    overflow: "hidden",
    marginBottom: 14,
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
  valuePropImageWrap: {
    width: "100%",
    height: 110,
    backgroundColor: "#E2E8F0",
    position: "relative",
  },
  valuePropImage: {
    width: "100%",
    height: "100%",
  },
  valuePropIconOverlay: {
    position: "absolute",
    bottom: 8,
    left: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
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
  testimonialsGrid: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  testimonialCard: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  testimonialHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  testimonialAvatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E2E8F0",
  },
  testimonialName: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  testimonialStation: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 2,
  },
  bikeRentedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  bikeRentedBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginVertical: 10,
  },
  starsScoreText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#D97706",
    marginLeft: 6,
  },
  testimonialComment: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 20,
  },
  articlesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  articleCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    overflow: "hidden",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  articleImage: {
    width: "100%",
    height: 140,
    backgroundColor: "#E2E8F0",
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
    fontWeight: "800",
    color: colors.primary,
  },
  articleMetaText: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  articleTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    lineHeight: 21,
  },
  articleDesc: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
    marginTop: 6,
  },
  articleReadMore: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 4,
  },
  articleReadMoreText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  appDownloadBanner: {
    marginHorizontal: 16,
    marginVertical: 20,
    borderRadius: 24,
    backgroundColor: "#F0FDF4",
    borderWidth: 1.5,
    borderColor: "#BBF7D0",
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  appDownloadLeft: {
    flex: 1,
    maxWidth: 620,
  },
  appDownloadRight: {
    marginLeft: 24,
    alignItems: "center",
  },
  appMockupImage: {
    width: 220,
    height: 200,
    borderRadius: 16,
  },
  appDownloadBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  appDownloadBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.primary,
  },
  appDownloadTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 30,
  },
  appDownloadSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 14,
  },
  appDownloadFeatures: {
    gap: 8,
    marginBottom: 18,
  },
  appFeatureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  appFeatureText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: "600",
  },
  appButtonsRow: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  storeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  storeSubText: {
    fontSize: 10,
    color: "#94A3B8",
  },
  storeMainText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.white,
  },
  faqContainer: {
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 24,
  },
  faqCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    padding: 16,
  },
  faqQuestionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  faqQuestionText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.text,
    flex: 1,
    paddingRight: 10,
  },
  faqAnswerText: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 10,
    lineHeight: 20,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: 10,
  },
  footerContainer: {
    marginTop: 20,
    marginHorizontal: 16,
    backgroundColor: colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    padding: 24,
  },
  footerTop: {
    gap: 20,
  },
  footerBrand: {
    maxWidth: 500,
  },
  footerBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  footerLogoBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  footerBrandName: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.primary,
  },
  footerLegalName: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6,
  },
  footerBrandDesc: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 19,
    marginBottom: 10,
  },
  footerDetailText: {
    fontSize: 12,
    color: colors.textSubtle,
    marginBottom: 4,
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
    fontWeight: "800",
    color: colors.text,
    marginBottom: 8,
  },
  footerLink: {
    fontSize: 12,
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
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  paymentBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#334155",
  },
  ministryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 6,
  },
  ministryBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#065F46",
  },
  footerDivider: {
    height: 1,
    backgroundColor: "#EAEFEA",
    marginVertical: 18,
  },
  footerBottom: {
    alignItems: "center",
  },
  footerCopyright: {
    fontSize: 12,
    color: colors.textSubtle,
    textAlign: "center",
    lineHeight: 18,
  },
  partnerBannerCard: {
    marginHorizontal: 16,
    marginVertical: 24,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  partnerBannerBg: {
    minHeight: 280,
    justifyContent: "center",
  },
  partnerBannerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    justifyContent: "center",
    padding: 24,
    borderRadius: 20,
  },
  partnerBannerContent: {
    maxWidth: 620,
  },
  partnerTag: {
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  partnerTagText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "600",
  },
  partnerBannerTitle: {
    color: colors.white,
    fontSize: 22,
    fontWeight: "600",
    lineHeight: 30,
  },
  partnerBannerDesc: {
    color: "#E2E8F0",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 16,
  },
  partnerBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 14,
  },
  partnerActionBtn: {
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  partnerActionBtnText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "800",
  },
  partnerHotlineText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
  },
  /* MIOTO SEARCH & TIME MODALS STYLES */
  miotoModalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  miotoSearchModalCard: {
    width: "100%",
    maxWidth: 620,
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  miotoTimeModalCard: {
    width: "100%",
    maxWidth: 680,
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  miotoModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    marginBottom: 16,
  },
  miotoModalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  miotoModalCloseBtn: {
    position: "absolute",
    right: 0,
    top: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  miotoSectionBlock: {
    marginBottom: 16,
  },
  miotoSectionLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  miotoSectionLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  miotoSelectTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  miotoSelectTriggerText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  miotoDropdownList: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    marginTop: 6,
    overflow: "hidden",
  },
  miotoDropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  miotoDropdownItemActive: {
    backgroundColor: "#F0FDF4",
  },
  miotoDropdownItemText: {
    fontSize: 13,
    color: "#334155",
    fontWeight: "600",
  },
  miotoDropdownItemTextActive: {
    color: colors.primary,
    fontWeight: "800",
  },
  miotoModalDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  miotoChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  miotoChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  miotoChipActive: {
    borderColor: colors.primary,
    backgroundColor: "#F0FDF4",
  },
  hotBadge: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    marginRight: 6,
  },
  hotBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: "700",
  },
  miotoChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  miotoChipTextActive: {
    color: colors.primary,
    fontWeight: "800",
  },
  miotoModalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  miotoSubmitBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
  },
  miotoSubmitBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  /* TIME MODAL TABS */
  miotoTimeTabsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    marginBottom: 16,
  },
  miotoTimeTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  miotoTimeTabActive: {
    borderBottomColor: colors.primary,
  },
  miotoTimeTabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748B",
  },
  miotoTimeTabTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  /* CALENDAR */
  miotoCalendarWrapper: {
    backgroundColor: "#FAFAFA",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    marginBottom: 16,
  },
  miotoMonthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  monthNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  monthTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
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
  singleCalendarContainer: {
    flexDirection: "column",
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
    fontWeight: "700",
    color: "#94A3B8",
  },
  datesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  calendarCell: {
    width: "14.28%",
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 1,
  },
  cellInRange: {
    backgroundColor: colors.primaryLight,
  },
  cellStart: {
    backgroundColor: colors.primaryLight,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  cellEnd: {
    backgroundColor: colors.primaryLight,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleActive: {
    backgroundColor: colors.primary,
  },
  dayNumberText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#0F172A",
  },
  dayNumberPast: {
    color: "#CBD5E1",
  },
  dayNumberHoliday: {
    color: "#EA580C",
    fontWeight: "600",
  },
  dayNumberActive: {
    color: colors.white,
    fontWeight: "600",
  },
  holidayNotesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  holidayNoteItem: {
    fontSize: 11,
    color: "#EA580C",
    fontWeight: "600",
  },
  /* TIME DROPDOWNS */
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
    fontWeight: "700",
    color: "#64748B",
    marginBottom: 6,
  },
  timeBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  timeBoxText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  timeArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 12,
    marginTop: 18,
  },
  hoursDropdownList: {
    position: "absolute",
    top: 64,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    zIndex: 99,
    maxHeight: 160,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  hourItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  hourItemText: {
    fontSize: 13,
    color: "#334155",
    fontWeight: "600",
  },
  hourItemTextActive: {
    color: colors.primary,
    fontWeight: "800",
  },
  /* TIME FOOTER */
  miotoTimeFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  timeSummaryLeft: {},
  timeSummaryDate: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  timeSummaryDuration: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  miotoTimeContinueBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  miotoTimeContinueBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
});
