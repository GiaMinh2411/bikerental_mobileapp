import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../components/ui";
import { colors } from "../theme/config";
import api from "../services/api";
import { getImageUrl, formatVND } from "../utils/format";

const PARTNER_BANNER = getImageUrl("/media/hero-banner.webp");

export const PartnerScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  // Active Tab: "owner" (Chủ xe cá nhân) or "business" (Doanh nghiệp & Điểm trạm)
  const [partnerMode, setPartnerMode] = useState<"owner" | "business">("owner");

  // Form states for Owner
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [bikeBrand, setBikeBrand] = useState("Giant");
  const [bikeType, setBikeType] = useState("Xe trợ lực điện");
  const [bikeCondition, setBikeCondition] = useState("Mới 95% - 99%");
  const [expectedRate, setExpectedRate] = useState("35.000");
  const [stationId, setStationId] = useState("1");
  const [accessories, setAccessories] = useState("Nón bảo hiểm, Khóa số");

  // Form states for Business
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessScale, setBusinessScale] = useState("10"); // 5, 10, 20, 50
  const [partnershipType, setPartnershipType] = useState("both"); // station, fleet, both

  const [submittedOwners, setSubmittedOwners] = useState<any[]>([]);
  const [submittedBusinesses, setSubmittedBusinesses] = useState<any[]>([]);
  const [showSuccessCard, setShowSuccessCard] = useState(false);

  const loadPartners = useCallback(async () => {
    try {
      const res = await api.get<{ items: any[] }>("/partners");
      if (!Array.isArray(res.data?.items)) return;
      const owners: any[] = [];
      const businesses: any[] = [];
      for (const item of res.data.items) {
        const formattedDate = item.created_at
          ? new Date(item.created_at).toLocaleDateString("vi-VN")
          : new Date().toLocaleDateString("vi-VN");
        if (item.kind === "owner") {
          owners.push({
            id: item.id,
            name: item.contact_name,
            phone: item.phone,
            brand: item.bike_brand,
            type: item.bike_type,
            rate: item.expected_rate,
            station: item.station_label,
            status: item.status || "ĐANG THẨM ĐỊNH",
            submittedAt: formattedDate,
          });
        } else {
          businesses.push({
            id: item.id,
            businessName: item.business_name,
            contactName: item.contact_name,
            phone: item.phone,
            address: item.address,
            scale: item.scale,
            status: item.status || "CHỜ KHẢO SÁT",
            submittedAt: formattedDate,
          });
        }
      }
      setSubmittedOwners(owners);
      setSubmittedBusinesses(businesses);
    } catch {
      // ignore offline load failure
    }
  }, []);

  useEffect(() => {
    void loadPartners();
  }, [loadPartners]);

  useFocusEffect(
    useCallback(() => {
      void loadPartners();
    }, [loadPartners])
  );

  const handleOwnerSubmit = async () => {
    if (!ownerName.trim() || !ownerPhone.trim()) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập họ tên và số điện thoại chủ xe.");
      return;
    }
    const stationLabel =
      stationId === "1"
        ? "Bến Bạch Đằng, Q.1"
        : stationId === "2"
          ? "Thảo Cầm Viên, Q.1"
          : "Công viên Tao Đàn, Q.1";
    try {
      const res = await api.post("/partners", {
        kind: "owner",
        contact_name: ownerName.trim(),
        phone: ownerPhone.trim(),
        bike_brand: bikeBrand,
        bike_type: bikeType,
        bike_condition: bikeCondition,
        expected_rate: expectedRate,
        station_label: stationLabel,
        accessories,
      });
      const created = res.data;
      const newEntry = {
        id: created.id || Date.now(),
        name: created.contact_name || ownerName.trim(),
        phone: created.phone || ownerPhone.trim(),
        brand: created.bike_brand || bikeBrand,
        type: created.bike_type || bikeType,
        rate: created.expected_rate || expectedRate,
        station: created.station_label || stationLabel,
        status: created.status || "ĐANG THẨM ĐỊNH",
        submittedAt: created.created_at
          ? new Date(created.created_at).toLocaleDateString("vi-VN")
          : new Date().toLocaleDateString("vi-VN"),
      };
      setSubmittedOwners((prev) => [newEntry, ...prev]);
      setShowSuccessCard(true);
      setOwnerName("");
      setOwnerPhone("");
      Alert.alert(
        "Đăng ký xe thành công",
        `Xe ${bikeBrand} (${bikeType}) đã được lưu lên hệ thống kiểm duyệt. Chuyên viên kỹ thuật sẽ liên hệ trong 24 giờ.`
      );
    } catch (err: any) {
      Alert.alert("Không thể gửi hồ sơ", err?.message || "Vui lòng thử lại sau.");
    }
  };

  const handleBusinessSubmit = async () => {
    if (!businessName.trim() || !contactName.trim() || !businessPhone.trim() || !businessAddress.trim()) {
      Alert.alert("Thiếu thông tin", "Vui lòng điền đầy đủ tên doanh nghiệp, người liên hệ, số điện thoại và địa chỉ.");
      return;
    }
    try {
      const res = await api.post("/partners", {
        kind: "business",
        business_name: businessName.trim(),
        contact_name: contactName.trim(),
        phone: businessPhone.trim(),
        address: businessAddress.trim(),
        scale: businessScale,
        partnership_type: partnershipType,
      });
      const created = res.data;
      const newEntry = {
        id: created.id || Date.now(),
        businessName: created.business_name || businessName.trim(),
        contactName: created.contact_name || contactName.trim(),
        phone: created.phone || businessPhone.trim(),
        address: created.address || businessAddress.trim(),
        scale: created.scale || businessScale,
        status: created.status || "CHỜ KHẢO SÁT",
        submittedAt: created.created_at
          ? new Date(created.created_at).toLocaleDateString("vi-VN")
          : new Date().toLocaleDateString("vi-VN"),
      };
      setSubmittedBusinesses((prev) => [newEntry, ...prev]);
      setShowSuccessCard(true);
      setBusinessName("");
      setContactName("");
      setBusinessPhone("");
      setBusinessAddress("");
      Alert.alert(
        "Hồ sơ đối tác đã tiếp nhận",
        `Đã lưu yêu cầu hợp tác từ ${newEntry.businessName} với quy mô ${businessScale} xe. Đội ngũ phát triển mạng lưới sẽ liên hệ trong 24 giờ.`
      );
    } catch (err: any) {
      Alert.alert("Không thể gửi hồ sơ", err?.message || "Vui lòng thử lại sau.");
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      {/* 1. EDITORIAL HERO SECTION */}
      <View style={styles.heroWrapper}>
        <View style={[styles.heroBannerSurface, isDesktop && styles.heroBannerSurfaceDesktop]}>
          <View style={styles.heroCopyCol}>
            <View style={styles.heroBadge}>
              <Ionicons name="briefcase-outline" size={14} color={colors.primary} />
              <Text style={styles.heroBadgeText}>Chương trình đối tác 2026</Text>
            </View>

            <Text style={styles.heroCardTitle}>
              <Text style={{ color: colors.primary }}>Cho thuê xe đạp</Text> và hợp tác mở điểm trạm
            </Text>

            <Text style={styles.heroCardDesc}>
              Dành cho <Text style={{ fontWeight: "700", color: colors.text }}>Chủ xe cá nhân</Text> muốn ký gửi xe nhàn rỗi (thu nhập 2–5 triệu/tháng) và <Text style={{ fontWeight: "700", color: colors.text }}>Doanh nghiệp / Cửa hàng</Text> muốn kết nối đội xe & mở trạm chia sẻ doanh thu 15%–25%.
            </Text>

            <View style={styles.heroDivider} />

            <View style={styles.hotlineRow}>
              <Ionicons name="call" size={16} color={colors.primary} />
              <Text style={styles.hotlineText}>
                Hotline Hợp Tác: <Text style={{ fontWeight: "600", color: colors.text }}>1900 6868</Text> (07:00 - 22:00)
              </Text>
            </View>
          </View>

          {isDesktop && (
            <Image
              source={{ uri: PARTNER_BANNER }}
              style={styles.heroSidePhoto}
              resizeMode="cover"
            />
          )}
        </View>
      </View>

      <View style={[styles.mainContainer, { maxWidth: 1120, width: "100%", alignSelf: "center" }]}>
        {/* 2. MODE SELECTOR TABS */}
        <View style={styles.modeTabsWrapper}>
          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.modeTab,
              partnerMode === "owner" && styles.modeTabActive,
            ]}
            onPress={() => setPartnerMode("owner")}
          >
            <Ionicons
              name="person-circle"
              size={20}
              color={partnerMode === "owner" ? colors.white : colors.textMuted}
            />
            <View style={{ marginLeft: 8 }}>
              <Text
                style={[
                  styles.modeTabTitle,
                  partnerMode === "owner" && styles.modeTabTitleActive,
                ]}
              >
                {width < 400 ? "Chủ xe cá nhân" : "Chủ xe cá nhân"}
              </Text>
              <Text
                style={[
                  styles.modeTabSub,
                  partnerMode === "owner" && styles.modeTabSubActive,
                ]}
              >
                {width < 400 ? "Ký gửi xe nhàn rỗi" : "Ký gửi xe đạp nhàn rỗi"}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.modeTab,
              partnerMode === "business" && styles.modeTabActive,
            ]}
            onPress={() => setPartnerMode("business")}
          >
            <Ionicons
              name="business"
              size={20}
              color={partnerMode === "business" ? colors.white : colors.textMuted}
            />
            <View style={{ marginLeft: 8, flexShrink: 1 }}>
              <Text
                style={[
                  styles.modeTabTitle,
                  partnerMode === "business" && styles.modeTabTitleActive,
                ]}
              >
                {width < 400 ? "Doanh nghiệp" : "Doanh nghiệp & Điểm trạm"}
              </Text>
              <Text
                style={[
                  styles.modeTabSub,
                  partnerMode === "business" && styles.modeTabSubActive,
                ]}
              >
                {width < 400 ? "Mở trạm & Đội xe" : "Đội xe lớn & Điểm kinh doanh"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 3. OWNER SECTION CONTENT */}
        {partnerMode === "owner" && (
          <View>
            {/* BENEFITS FOR BIKE OWNERS */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>
                Quyền lợi độc quyền khi <Text style={{ color: colors.primary }}>Chủ Xe Ký Gửi</Text>
              </Text>
              <Text style={styles.sectionSubtitle}>
                Chiếc xe đạp để không tại nhà có thể trở thành tài sản sinh lời đều đặn mỗi tháng mà bạn không cần bận tâm quản lý.
              </Text>

              <View style={styles.benefitsGrid}>
                {[
                  {
                    icon: "wallet",
                    title: "Thu nhập thụ động 2 - 5 triệu/tháng",
                    desc: "Hưởng 75% giá trị mỗi giờ thuê xe. Nhận tiền chuyển khoản tự động vào tài khoản ngân hàng định kỳ ngày 5 hàng tháng.",
                  },
                  {
                    icon: "shield-checkmark",
                    title: "Bảo hiểm mất cắp & Hư hại 100%",
                    desc: "Tất cả xe được gắn chip định vị GPS và khóa thông minh QR. Nếu có tổn hại hoặc sự cố, Bike Rental bồi hoàn 100% giá trị xe mới.",
                  },
                  {
                    icon: "build",
                    title: "Bảo dưỡng & Rửa xe hoàn toàn 0đ",
                    desc: "Kỹ thuật viên Bike Rental định kỳ tra dầu xích, căn chỉnh bộ đề Shimano, căng lốp và vệ sinh xe sáng bóng hàng tuần.",
                  },
                  {
                    icon: "calendar",
                    title: "Toàn quyền sử dụng xe bất cứ khi nào",
                    desc: "Cần dùng xe đi dạo hay tập thể thao? Bạn chỉ cần mở app đặt lịch lấy lại xe miễn phí chỉ trong vài giây.",
                  },
                ].map((item, idx) => (
                  <Card key={idx} style={[styles.benefitCard, isDesktop && { width: "48.5%" }]}>
                    <View style={styles.benefitIconBox}>
                      <Ionicons name={item.icon as any} size={22} color={colors.primary} />
                    </View>
                    <Text style={styles.benefitTitle}>{item.title}</Text>
                    <Text style={styles.benefitDesc}>{item.desc}</Text>
                  </Card>
                ))}
              </View>
            </View>

            {/* REVENUE CALCULATOR FOR OWNERS */}
            <Card style={styles.calculatorCard}>
              <View style={styles.calcHeader}>
                <Ionicons name="calculator" size={20} color={colors.primary} />
                <Text style={styles.calcTitle}>Bảng tính thu nhập dự kiến cho Chủ xe</Text>
              </View>
              <View style={styles.calcRow}>
                <View style={styles.calcCol}>
                  <Text style={styles.calcLabel}>Dòng xe ký gửi</Text>
                  <Text style={styles.calcValHighlight}>{bikeType}</Text>
                </View>
                <View style={styles.calcCol}>
                  <Text style={styles.calcLabel}>Giá thuê đề xuất</Text>
                  <Text style={styles.calcValHighlight}>{expectedRate} đ/giờ</Text>
                </View>
                <View style={styles.calcCol}>
                  <Text style={styles.calcLabel}>Số giờ thuê TB/tháng</Text>
                  <Text style={styles.calcValHighlight}>90 – 120 giờ</Text>
                </View>
                <View style={[styles.calcCol, styles.calcResultCol]}>
                  <Text style={styles.calcLabel}>Thu nhập dự kiến / tháng</Text>
                  <Text style={styles.calcTotalText}>
                    {bikeType === "Xe trợ lực điện" ? "3.200.000 – 4.800.000 đ" : "1.800.000 – 3.200.000 đ"}
                  </Text>
                </View>
              </View>
            </Card>

            {/* FORM FOR OWNERS */}
            <Card style={styles.formCard}>
              <View style={styles.formHeaderRow}>
                <Ionicons name="bicycle" size={24} color={colors.primary} />
                <View style={{ marginLeft: 10 }}>
                  <Text style={styles.formCardTitle}>Đăng ký thông tin xe đạp cho thuê</Text>
                  <Text style={styles.formCardSub}>Điền nhanh thông tin - Chuyên viên sẽ liên hệ trong 24h</Text>
                </View>
              </View>

              <View style={styles.formGrid}>
                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Họ và tên chủ xe *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="VD: Nguyễn Văn An"
                    value={ownerName}
                    onChangeText={setOwnerName}
                    placeholderTextColor={colors.textSubtle}
                  />
                </View>

                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Số điện thoại liên hệ *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="VD: 0901 234 567"
                    value={ownerPhone}
                    onChangeText={setOwnerPhone}
                    keyboardType="phone-pad"
                    placeholderTextColor={colors.textSubtle}
                  />
                </View>

                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Hãng sản xuất / Thương hiệu</Text>
                  <View style={styles.choiceRow}>
                    {["Giant", "Trek", "Thống Nhất", "Asama", "Trinx"].map((b) => (
                      <TouchableOpacity
                        key={b}
                        style={[styles.choiceChip, bikeBrand === b && styles.choiceChipActive]}
                        onPress={() => setBikeBrand(b)}
                      >
                        <Text style={[styles.choiceChipText, bikeBrand === b && styles.choiceChipTextActive]}>
                          {b}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Dòng xe</Text>
                  <View style={styles.choiceRow}>
                    {["Xe trợ lực điện", "Địa hình MTB", "Đường trường Road", "Xe phố", "Xe gấp", "Xe đôi"].map((t) => (
                      <TouchableOpacity
                        key={t}
                        style={[styles.choiceChip, bikeType === t && styles.choiceChipActive]}
                        onPress={() => setBikeType(t)}
                      >
                        <Text style={[styles.choiceChipText, bikeType === t && styles.choiceChipTextActive]}>
                          {t}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Tình trạng xe hiện tại</Text>
                  <View style={styles.choiceRow}>
                    {["Mới 95% - 99%", "Mới 85% - 94%", "Mới 70% - 84%"].map((c) => (
                      <TouchableOpacity
                        key={c}
                        style={[styles.choiceChip, bikeCondition === c && styles.choiceChipActive]}
                        onPress={() => setBikeCondition(c)}
                      >
                        <Text style={[styles.choiceChipText, bikeCondition === c && styles.choiceChipTextActive]}>
                          {c}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Trạm mong muốn bàn giao xe</Text>
                  <View style={styles.choiceRow}>
                    {[
                      { id: "1", name: "Bến Bạch Đằng (Q.1)" },
                      { id: "2", name: "Thảo Cầm Viên (Q.1)" },
                      { id: "3", name: "Tao Đàn (Q.1)" },
                      { id: "4", name: "Bến Nhà Rồng (Q.4)" },
                      { id: "5", name: "Gia Định (Gò Vấp)" },
                      { id: "6", name: "Phú Mỹ Hưng (Q.7)" },
                    ].map((s) => (
                      <TouchableOpacity
                        key={s.id}
                        style={[styles.choiceChip, stationId === s.id && styles.choiceChipActive]}
                        onPress={() => setStationId(s.id)}
                      >
                        <Text style={[styles.choiceChipText, stationId === s.id && styles.choiceChipTextActive]}>
                          {s.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={[styles.formGroup, { width: "100%" }]}>
                  <Text style={styles.inputLabel}>Phụ kiện kèm theo (nếu có)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="VD: 01 nón bảo hiểm, khóa số chống trộm, giỏ xe, túi đựng..."
                    value={accessories}
                    onChangeText={setAccessories}
                    placeholderTextColor={colors.textSubtle}
                  />
                </View>
              </View>

              <TouchableOpacity
                accessibilityRole="button"
                style={styles.submitBtn}
                onPress={handleOwnerSubmit}
              >
                <Text style={styles.submitBtnText}>Đăng ký ký gửi xe cho thuê</Text>
                <Ionicons name="checkmark-circle" size={18} color={colors.white} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </Card>
          </View>
        )}

        {/* 4. BUSINESS & ENTERPRISE CONTENT */}
        {partnerMode === "business" && (
          <View>
            {/* BENEFITS FOR BUSINESSES */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>
                Hợp tác <Text style={{ color: colors.primary }}>Doanh Nghiệp & Mở Điểm Trạm</Text>
              </Text>
              <Text style={styles.sectionSubtitle}>
                Tận dụng mặt bằng sảnh, vỉa hè kinh doanh (chỉ 2-4m²) hoặc chuỗi khách sạn/resort để mở trạm xe đạp công nghệ.
              </Text>

              <View style={styles.benefitsGrid}>
                {[
                  {
                    icon: "trending-up",
                    title: "Chia sẻ 15% - 25% doanh thu hàng tuần",
                    desc: "Tạo dòng tiền thụ động 10 - 40 triệu/tháng từ trạm xe mà không phải trả phí nhượng quyền hay quản lý nhân sự.",
                  },
                  {
                    icon: "storefront",
                    title: "Kéo 200+ lượt khách ghé mỗi tuần",
                    desc: "Người thuê xe thường dừng chân uống cà phê, mua sắm hoặc lưu trú, giúp gia tăng doanh số bán lẻ cho cơ sở của bạn.",
                  },
                  {
                    icon: "hardware-chip",
                    title: "100% Tài trợ trụ dock khóa thông minh",
                    desc: "Bike Rental cung cấp toàn bộ thiết bị trạm sạc điện, trụ khóa QR, camera an ninh và biển hiệu thương hiệu miễn phí.",
                  },
                  {
                    icon: "leaf",
                    title: "Khẳng định thương hiệu Xanh ESG",
                    desc: "Nâng cao uy tín doanh nghiệp với chứng chỉ di chuyển xanh, thu hút khách quốc tế và khách hàng quan tâm môi trường.",
                  },
                ].map((item, idx) => (
                  <Card key={idx} style={[styles.benefitCard, isDesktop && { width: "48.5%" }]}>
                    <View style={styles.benefitIconBox}>
                      <Ionicons name={item.icon as any} size={22} color={colors.primary} />
                    </View>
                    <Text style={styles.benefitTitle}>{item.title}</Text>
                    <Text style={styles.benefitDesc}>{item.desc}</Text>
                  </Card>
                ))}
              </View>
            </View>

            {/* SCALE EARNINGS CARD */}
            <Card style={styles.calculatorCard}>
              <View style={styles.calcHeader}>
                <Ionicons name="bar-chart" size={20} color={colors.primary} />
                <Text style={styles.calcTitle}>Ước tính doanh thu chia sẻ theo quy mô trạm</Text>
              </View>
              <View style={styles.calcRow}>
                <View style={styles.calcCol}>
                  <Text style={styles.calcLabel}>Quy mô 5 xe (2m²)</Text>
                  <Text style={styles.calcTotalText}>3 – 6 triệu/tháng</Text>
                  <Text style={styles.calcSubDesc}>Phù hợp quán cafe, shop nhỏ</Text>
                </View>
                <View style={styles.calcCol}>
                  <Text style={styles.calcLabel}>Quy mô 10 xe (4m²)</Text>
                  <Text style={styles.calcTotalText}>7 – 14 triệu/tháng</Text>
                  <Text style={styles.calcSubDesc}>Tòa nhà văn phòng, khách sạn</Text>
                </View>
                <View style={styles.calcCol}>
                  <Text style={styles.calcLabel}>Quy mô 20 xe (8m²)</Text>
                  <Text style={styles.calcTotalText}>15 – 28 triệu/tháng</Text>
                  <Text style={styles.calcSubDesc}>Công viên, TTTM, chung cư lớn</Text>
                </View>
                <View style={[styles.calcCol, styles.calcResultCol]}>
                  <Text style={styles.calcLabel}>Quy mô 50+ xe (Hạm đội)</Text>
                  <Text style={styles.calcTotalText}>40 – 75+ triệu/tháng</Text>
                  <Text style={styles.calcSubDesc}>Khu đô thị, Resort, Chuỗi bán lẻ</Text>
                </View>
              </View>
            </Card>

            {/* FORM FOR BUSINESSES */}
            <Card style={styles.formCard}>
              <View style={styles.formHeaderRow}>
                <Ionicons name="business" size={24} color={colors.primary} />
                <View style={{ marginLeft: 10 }}>
                  <Text style={styles.formCardTitle}>Hồ sơ đăng ký hợp tác Doanh nghiệp & Điểm trạm</Text>
                  <Text style={styles.formCardSub}>Ký kết hợp đồng điện tử & triển khai lắp đặt trọn gói trong 48h</Text>
                </View>
              </View>

              <View style={styles.formGrid}>
                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Tên doanh nghiệp / Đơn vị kinh doanh *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="VD: Cà phê Sông Sài Gòn / Khách sạn Riverside"
                    value={businessName}
                    onChangeText={setBusinessName}
                    placeholderTextColor={colors.textSubtle}
                  />
                </View>

                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Họ tên người đại diện *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="VD: Trần Hoàng Long (Quản lý)"
                    value={contactName}
                    onChangeText={setContactName}
                    placeholderTextColor={colors.textSubtle}
                  />
                </View>

                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Số điện thoại liên hệ *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="VD: 0988 765 432"
                    value={businessPhone}
                    onChangeText={setBusinessPhone}
                    keyboardType="phone-pad"
                    placeholderTextColor={colors.textSubtle}
                  />
                </View>

                <View style={[styles.formGroup, isDesktop && { width: "48%" }]}>
                  <Text style={styles.inputLabel}>Quy mô đội xe / điểm trạm dự kiến</Text>
                  <View style={styles.choiceRow}>
                    {[
                      { val: "5", label: "5 xe (2m²)" },
                      { val: "10", label: "10 xe (4m²)" },
                      { val: "20", label: "20 xe (8m²)" },
                      { val: "50", label: "50+ xe (Lớn)" },
                    ].map((item) => (
                      <TouchableOpacity
                        key={item.val}
                        style={[styles.choiceChip, businessScale === item.val && styles.choiceChipActive]}
                        onPress={() => setBusinessScale(item.val)}
                      >
                        <Text style={[styles.choiceChipText, businessScale === item.val && styles.choiceChipTextActive]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={[styles.formGroup, { width: "100%" }]}>
                  <Text style={styles.inputLabel}>Địa chỉ mặt bằng dự kiến đặt trạm xe *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="VD: 15B Tôn Đức Thắng, Phường Bến Nghé, Quận 1, TP.HCM"
                    value={businessAddress}
                    onChangeText={setBusinessAddress}
                    placeholderTextColor={colors.textSubtle}
                  />
                </View>

                <View style={[styles.formGroup, { width: "100%" }]}>
                  <Text style={styles.inputLabel}>Hình thức hợp tác mong muốn</Text>
                  <View style={styles.choiceRow}>
                    {[
                      { val: "station", label: "Mở điểm trạm tại sảnh/vỉa hè" },
                      { val: "fleet", label: "Đóng góp đội xe đạp/xe điện" },
                      { val: "both", label: "Cả hai (Mở trạm & cung cấp xe)" },
                    ].map((item) => (
                      <TouchableOpacity
                        key={item.val}
                        style={[styles.choiceChip, partnershipType === item.val && styles.choiceChipActive]}
                        onPress={() => setPartnershipType(item.val)}
                      >
                        <Text style={[styles.choiceChipText, partnershipType === item.val && styles.choiceChipTextActive]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              <TouchableOpacity
                accessibilityRole="button"
                style={styles.submitBtn}
                onPress={handleBusinessSubmit}
              >
                <Text style={styles.submitBtnText}>Gửi hồ sơ hợp tác doanh nghiệp</Text>
                <Ionicons name="send" size={16} color={colors.white} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </Card>
          </View>
        )}

        {/* 5. RECENT SUBMISSIONS / ACTIVITY LOG */}
        {(submittedOwners.length > 0 || submittedBusinesses.length > 0) && (
          <View style={styles.submittedSection}>
            <View style={styles.submittedHeaderRow}>
              <Text style={styles.submittedTitle}>Danh sách hồ sơ bạn đã gửi</Text>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.refreshPartnerBtn}
                onPress={() => void loadPartners()}
              >
                <Ionicons name="refresh-outline" size={14} color={colors.primary} />
                <Text style={styles.refreshPartnerText}>Cập nhật trạng thái</Text>
              </TouchableOpacity>
            </View>
            {submittedOwners.map((item) => {
              const isApproved = item.status === "ĐÃ DUYỆT";
              const isRejected = item.status === "TỪ CHỐI";
              return (
                <Card key={item.id} style={styles.submittedCard}>
                  <View style={styles.submittedHeader}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Ionicons name="bicycle" size={16} color={colors.primary} />
                      <Text style={styles.submittedName}>{item.brand} · {item.type}</Text>
                    </View>
                    <View
                      style={[
                        styles.submittedBadge,
                        isApproved && styles.submittedBadgeApproved,
                        isRejected && styles.submittedBadgeRejected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.submittedBadgeText,
                          isApproved && styles.submittedBadgeTextApproved,
                          isRejected && styles.submittedBadgeTextRejected,
                        ]}
                      >
                        {item.status || "ĐANG THẨM ĐỊNH"}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.submittedDetail}>
                    Chủ xe: {item.name} ({item.phone}) · Trạm ký gửi: {item.station} · Giá đề xuất: {item.rate} đ/h
                  </Text>
                  {isApproved && (
                    <Text style={styles.activatedHint}>
                      Đã kích hoạt xe ký gửi mã PRT-{item.id} vào đội xe hoạt động trên hệ thống.
                    </Text>
                  )}
                  <Text style={styles.submittedDate}>Thời gian gửi: {item.submittedAt}</Text>
                </Card>
              );
            })}

            {submittedBusinesses.map((item) => {
              const isApproved = item.status === "ĐÃ DUYỆT";
              const isRejected = item.status === "TỪ CHỐI";
              return (
                <Card key={item.id} style={styles.submittedCard}>
                  <View style={styles.submittedHeader}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Ionicons name="business" size={16} color={colors.primary} />
                      <Text style={styles.submittedName}>{item.businessName}</Text>
                    </View>
                    <View
                      style={[
                        styles.submittedBadge,
                        isApproved && styles.submittedBadgeApproved,
                        isRejected && styles.submittedBadgeRejected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.submittedBadgeText,
                          isApproved && styles.submittedBadgeTextApproved,
                          isRejected && styles.submittedBadgeTextRejected,
                        ]}
                      >
                        {item.status || "CHỜ KHẢO SÁT"}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.submittedDetail}>
                    Đại diện: {item.contactName} ({item.phone}) · Địa chỉ: {item.address} · Quy mô: {item.scale} xe
                  </Text>
                  {isApproved && (
                    <Text style={styles.activatedHint}>
                      Trạm đối tác và đội xe đã được kích hoạt trên bản đồ hệ thống.
                    </Text>
                  )}
                  <Text style={styles.submittedDate}>Thời gian gửi: {item.submittedAt}</Text>
                </Card>
              );
            })}
          </View>
        )}

        {/* 6. 3-STEP COOPERATION PROCESS */}
        <View style={styles.processBlock}>
          <Text style={styles.processHeading}>Quy trình hợp tác 3 bước tinh gọn</Text>
          <View style={styles.processGrid}>
            {[
              {
                step: "01",
                title: "Điền hồ sơ online",
                desc: "Chủ xe hoặc doanh nghiệp chỉ mất 2 phút gửi thông tin cơ bản về xe hoặc mặt bằng.",
              },
              {
                step: "02",
                title: "Khảo sát & Kiểm định 24h",
                desc: "Đội ngũ kỹ thuật viên đến tận nơi kiểm tra chất lượng xe hoặc đo đạc vị trí lắp trạm.",
              },
              {
                step: "03",
                title: "Lắp đặt & Kích hoạt chia sẻ",
                desc: "Gắn định vị GPS, trụ dock khóa QR và bắt đầu nhận chia sẻ doanh thu tự động hàng tuần.",
              },
            ].map((p, idx) => (
              <View key={idx} style={[styles.processItem, isDesktop && { width: "31%" }]}>
                <View style={styles.processNumberCircle}>
                  <Text style={styles.processNumber}>{p.step}</Text>
                </View>
                <Text style={styles.processTitle}>{p.title}</Text>
                <Text style={styles.processDesc}>{p.desc}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 60,
  },
  heroWrapper: {
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 16,
    marginBottom: 20,
    alignItems: "center",
  },
  heroBannerSurface: {
    width: "100%",
    maxWidth: 1120,
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 20,
  },
  heroBannerSurfaceDesktop: {
    flexDirection: "row",
    alignItems: "center",
    padding: 24,
  },
  heroCopyCol: {
    flex: 1,
  },
  heroSidePhoto: {
    width: 340,
    height: 210,
    borderRadius: 12,
    backgroundColor: "#E8ECE9",
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E8F7EE",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.primary,
  },
  heroCardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 30,
  },
  heroCardDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
    marginTop: 8,
  },
  heroDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  hotlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hotlineText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  mainContainer: {
    paddingHorizontal: 16,
  },
  modeTabsWrapper: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  modeTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modeTabTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  modeTabTitleActive: {
    color: colors.white,
  },
  modeTabSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  modeTabSubActive: {
    color: "rgba(255, 255, 255, 0.85)",
  },
  sectionBlock: {
    marginBottom: 24,
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 19,
    marginBottom: 16,
  },
  benefitsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  benefitCard: {
    width: "100%",
    padding: 16,
    borderRadius: 18,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: "rgba(24, 24, 22, 0.08)",
  },
  benefitIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  benefitTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  benefitDesc: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  calculatorCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: "#F7F7F5",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 24,
  },
  calcHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  calcTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  calcRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    justifyContent: "space-between",
  },
  calcCol: {
    flex: 1,
    minWidth: 140,
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(24, 24, 22, 0.08)",
  },
  calcResultCol: {
    backgroundColor: "#E8F7EE",
    borderColor: "#C6ECD4",
  },
  calcLabel: {
    fontSize: 11,
    color: colors.textSubtle,
    fontWeight: "600",
  },
  calcValHighlight: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginTop: 4,
  },
  calcTotalText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primary,
    marginTop: 4,
  },
  calcSubDesc: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  formCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(24, 24, 22, 0.08)",
    marginBottom: 24,
  },
  formHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  formCardTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
  },
  formCardSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  formGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  formGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: "#F7F7F5",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 13,
    color: colors.text,
  },
  choiceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  choiceChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  choiceChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  choiceChipText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "600",
  },
  choiceChipTextActive: {
    color: colors.white,
    fontWeight: "700",
  },
  submitBtn: {
    backgroundColor: colors.primary,
    height: 48,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  submittedSection: {
    marginBottom: 24,
  },
  submittedHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    gap: 8,
  },
  submittedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  refreshPartnerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: colors.primaryLighter,
    borderWidth: 1,
    borderColor: "rgba(0, 132, 61, 0.25)",
  },
  refreshPartnerText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  submittedCard: {
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(24, 24, 22, 0.08)",
  },
  submittedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  submittedName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  submittedBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  submittedBadgeApproved: {
    backgroundColor: "#E8F7EE",
  },
  submittedBadgeRejected: {
    backgroundColor: "#FEF2F2",
  },
  submittedBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#D97706",
  },
  submittedBadgeTextApproved: {
    color: colors.primary,
  },
  submittedBadgeTextRejected: {
    color: colors.error,
  },
  activatedHint: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
    marginTop: 6,
  },
  submittedDetail: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
  submittedDate: {
    fontSize: 11,
    color: colors.textSubtle,
    marginTop: 4,
  },
  processBlock: {
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(24, 24, 22, 0.08)",
  },
  processHeading: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginBottom: 20,
  },
  processGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 16,
  },
  processItem: {
    width: "100%",
    alignItems: "center",
    textAlign: "center",
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(24, 24, 22, 0.08)",
  },
  processNumberCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  processNumber: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
  processTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  processDesc: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
});
