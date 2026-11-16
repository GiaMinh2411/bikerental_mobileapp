import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  TextInput,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card } from "../components/ui";
import { colors } from "../theme/config";
import { getImageUrl } from "../utils/format";

const PARTNER_BANNER = getImageUrl("/media/hero-banner.webp");

export const PartnerScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [address, setAddress] = useState("");
  const [stationSize, setStationSize] = useState("10"); // 5, 10, 20
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      Alert.alert(
        "Thiếu thông tin",
        "Vui lòng điền họ tên, số điện thoại và địa chỉ dự kiến đặt trạm nhé!"
      );
      return;
    }

    setIsSubmitted(true);
    Alert.alert(
      "Đăng ký thành công!",
      "Bike Rental đã tiếp nhận thông tin đối tác của bạn. Chuyên viên phát triển điểm trạm sẽ liên hệ lại trong vòng 24 giờ để khảo sát và lắp đặt trạm xe miễn phí!",
      [{ text: "Đồng ý", onPress: () => {} }]
    );
  };

  const isDesktop = width >= 768;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      {/* 1. HERO BANNER - MIOTO STYLE */}
      <View style={styles.heroWrapper}>
        <ImageBackground
          source={{ uri: PARTNER_BANNER }}
          style={styles.heroBackground}
          imageStyle={{ borderRadius: 16 }}
          resizeMode="cover"
        >
          <View style={styles.heroOverlay}>
            <View style={[styles.heroCard, isDesktop && styles.heroCardDesktop]}>
              <Text style={styles.heroCardTitle}>
                <Text style={{ color: colors.primary }}>Hợp Tác Điểm Trạm</Text> & Ký Gửi Xe Đạp Để Gia Tăng Thu Nhập Đến 15tr/Tháng!
              </Text>

              <Text style={styles.heroCardDesc}>
                Bike Rental không thu phí khi bạn đăng ký điểm trạm. Bạn được chia sẻ 15% - 25% doanh thu thuê xe thực tế và thu hút thêm hàng trăm lượt khách ghé thăm cơ sở mỗi tuần.
              </Text>

              <View style={styles.heroDivider} />

              <View style={styles.hotlineRow}>
                <Ionicons name="call" size={16} color={colors.primary} />
                <Text style={styles.hotlineText}>
                  Hotline Đối Tác: <Text style={{ fontWeight: "800", color: colors.text }}>1900 6868</Text> (7AM - 10PM)
                </Text>
              </View>

              <TouchableOpacity
                accessibilityRole="button"
                style={styles.heroCtaBtn}
                onPress={() => {
                  // scroll down to form
                }}
              >
                <Text style={styles.heroCtaBtnText}>Đăng ký điểm trạm ngay</Text>
                <Ionicons name="arrow-down-circle" size={18} color={colors.white} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>
          </View>
        </ImageBackground>
      </View>

      <View style={[styles.mainContainer, { maxWidth: 1120, width: "100%", alignSelf: "center" }]}>
        {/* 2. TẠI SAO BẠN NÊN MỞ ĐIỂM TRẠM BIKE RENTAL */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>
            Tại sao bạn nên mở điểm trạm trên <Text style={{ color: colors.primary }}>BIKE RENTAL</Text>?
          </Text>
          <Text style={styles.sectionSubtitle}>
            Giải pháp thông minh tận dụng sảnh, vỉa hè hoặc mặt bằng sẵn có để tạo nguồn thu nhập thụ động bền vững.
          </Text>

          <View style={styles.benefitsGrid}>
            {[
              {
                icon: "trending-up",
                title: "Gia tăng thu nhập 5-15 triệu/tháng",
                desc: "Nhận hoa hồng chia sẻ minh bạch từ 15% - 25% trên mọi lượt khách thuê xe tại trạm của bạn, đối soát tự động hàng tuần.",
              },
              {
                icon: "construct",
                title: "Lắp đặt & Bảo trì 0 đồng",
                desc: "Bike Rental hỗ trợ 100% chi phí lắp đặt trụ khóa thông minh QR, trạm sạc xe trợ lực điện và bảo trì xích líp định kỳ.",
              },
              {
                icon: "storefront",
                title: "Thu hút khách hàng mới ghé thăm",
                desc: "Khách thuê xe đạp thường xuyên dừng chân uống cà phê, mua sắm, check-in, giúp tăng lượng khách cho điểm kinh doanh của bạn.",
              },
              {
                icon: "shield-checkmark",
                title: "Bảo hiểm & An toàn 100%",
                desc: "Xe trang bị định vị GPS toàn cầu và khóa điện tử chống trộm. Bike Rental chịu toàn bộ rủi ro mất cắp hay hư hại.",
              },
              {
                icon: "people",
                title: "Toàn quyền quyết định số lượng xe",
                desc: "Linh hoạt lựa chọn đặt từ 5 xe, 10 xe đến 20 xe phù hợp với diện tích mặt bằng chỉ từ 2-4m².",
              },
              {
                icon: "leaf",
                title: "Xây dựng hình ảnh thương hiệu xanh",
                desc: "Góp phần giảm phát thải carbon, quảng bá hình ảnh doanh nghiệp thân thiện với môi trường và phong cách sống lành mạnh.",
              },
            ].map((item, idx) => (
              <Card key={idx} style={[styles.benefitCard, isDesktop && { width: "31.5%" }]}>
                <View style={styles.benefitIconBox}>
                  <Ionicons name={item.icon as any} size={22} color={colors.primary} />
                </View>
                <Text style={styles.benefitTitle}>{item.title}</Text>
                <Text style={styles.benefitDesc}>{item.desc}</Text>
              </Card>
            ))}
          </View>
        </View>

        {/* 3. THU NHẬP ƯỚC TÍNH CỦA ĐIỂM TRẠM ĐỐI TÁC */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Thu nhập ước tính của Điểm Trạm</Text>
          <Text style={styles.sectionSubtitle}>
            (Ước tính hoa hồng nhận được sau khi trừ chi phí vận hành nền tảng)
          </Text>

          <View style={styles.estimatesRow}>
            <View style={[styles.estimateCard, { borderColor: "#C6ECD4", backgroundColor: "#F2FBF6" }]}>
              <View style={styles.estimateBadge}>
                <Text style={styles.estimateBadgeText}>MẶT BẰNG NHỎ</Text>
              </View>
              <Text style={styles.estimateSize}>Trạm 5 xe</Text>
              <Text style={styles.estimateIncome}>Từ 3 - 6 triệu</Text>
              <Text style={styles.estimatePeriod}>/tháng</Text>
              <Text style={styles.estimateDetail}>
                Phù hợp: Quán cafe nhỏ, tiệm bánh, homestay, cửa hàng tiện lợi (diện tích 2m²)
              </Text>
            </View>

            <View style={[styles.estimateCard, { borderColor: colors.primary, backgroundColor: "#E8F7EE", borderWidth: 2 }]}>
              <View style={[styles.estimateBadge, { backgroundColor: colors.primary }]}>
                <Text style={[styles.estimateBadgeText, { color: colors.white }]}>PHỔ BIẾN NHẤT</Text>
              </View>
              <Text style={styles.estimateSize}>Trạm 10 xe</Text>
              <Text style={[styles.estimateIncome, { color: colors.primary }]}>Từ 7 - 12 triệu</Text>
              <Text style={styles.estimatePeriod}>/tháng</Text>
              <Text style={styles.estimateDetail}>
                Phù hợp: Khách sạn 3-4 sao, quán cafe mặt tiền lớn, toà nhà văn phòng, phòng gym (diện tích 4m²)
              </Text>
            </View>

            <View style={[styles.estimateCard, { borderColor: "#BFDBFE", backgroundColor: "#EFF6FF" }]}>
              <View style={[styles.estimateBadge, { backgroundColor: "#DBEAFE" }]}>
                <Text style={[styles.estimateBadgeText, { color: "#2563EB" }]}>DOANH NGHIỆP LỚN</Text>
              </View>
              <Text style={styles.estimateSize}>Trạm 20+ xe</Text>
              <Text style={[styles.estimateIncome, { color: "#2563EB" }]}>Từ 15 - 25 triệu</Text>
              <Text style={styles.estimatePeriod}>/tháng</Text>
              <Text style={styles.estimateDetail}>
                Phù hợp: Trung tâm thương mại, khu đô thị lớn, trường đại học, khu công nghệ cao (diện tích 8m²)
              </Text>
            </View>
          </View>
        </View>

        {/* 4. 3 BƯỚC ĐĂNG KÝ MỞ TRẠM */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>3 bước mở trạm trên BIKE RENTAL</Text>
          <View style={styles.stepsRow}>
            {[
              {
                step: "1",
                title: "Điền thông tin đăng ký",
                desc: "Cung cấp tên cơ sở, địa chỉ dự kiến và số điện thoại liên hệ.",
              },
              {
                step: "2",
                title: "Khảo sát trong 24h",
                desc: "Đội ngũ kỹ thuật Bike Rental đến tận nơi khảo sát mặt bằng và thống nhất mẫu xe.",
              },
              {
                step: "3",
                title: "Lắp đặt & Thu lợi nhuận",
                desc: "Bàn giao trụ khóa, biển nhận diện và bắt đầu đón khách thuê xe tự động.",
              },
            ].map((st, idx) => (
              <View key={idx} style={styles.stepItem}>
                <View style={styles.stepNumberBadge}>
                  <Text style={styles.stepNumberText}>{st.step}</Text>
                </View>
                <Text style={styles.stepTitle}>{st.title}</Text>
                <Text style={styles.stepDesc}>{st.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 5. FORM ĐĂNG KÝ HỢP TÁC */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Đăng Ký Trở Thành Điểm Trạm Đối Tác</Text>
          <Text style={styles.formSubtitle}>
            Điền thông tin bên dưới, chuyên viên Bike Rental sẽ liên hệ tư vấn và khảo sát miễn phí trong 24 giờ.
          </Text>

          <View style={styles.formGrid}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Họ và tên của bạn *</Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="VD: Nguyễn Văn An"
                placeholderTextColor={colors.textSubtle}
                style={styles.formInput}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Số điện thoại liên hệ *</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="VD: 0901 234 567"
                keyboardType="phone-pad"
                placeholderTextColor={colors.textSubtle}
                style={styles.formInput}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Tên điểm kinh doanh / Cơ sở</Text>
              <TextInput
                value={businessName}
                onChangeText={setBusinessName}
                placeholder="VD: The Coffee House Bạch Đằng / Khách sạn Silverland"
                placeholderTextColor={colors.textSubtle}
                style={styles.formInput}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Địa chỉ dự kiến đặt trạm *</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="VD: 15 Lê Duẩn, P. Bến Nghé, Quận 1, TP.HCM"
                placeholderTextColor={colors.textSubtle}
                style={styles.formInput}
              />
            </View>

            <View style={styles.formGroupFull}>
              <Text style={styles.formLabel}>Quy mô trạm mong muốn</Text>
              <View style={styles.sizeSegmentRow}>
                {[
                  { label: "Trạm nhỏ (5 xe)", value: "5" },
                  { label: "Trạm tiêu chuẩn (10 xe)", value: "10" },
                  { label: "Trạm lớn (20+ xe)", value: "20" },
                ].map((s) => (
                  <TouchableOpacity
                    key={s.value}
                    accessibilityRole="button"
                    style={[
                      styles.sizeSegmentBtn,
                      stationSize === s.value && styles.sizeSegmentBtnActive,
                    ]}
                    onPress={() => setStationSize(s.value)}
                  >
                    <Text
                      style={[
                        styles.sizeSegmentText,
                        stationSize === s.value && styles.sizeSegmentTextActive,
                      ]}
                    >
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formGroupFull}>
              <Button
                title={isSubmitted ? "Đã gửi đăng ký thành công" : "Gửi thông tin đăng ký điểm trạm"}
                icon="checkmark-circle"
                size="lg"
                onPress={handleSubmit}
                style={{ marginTop: 10 }}
              />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  heroWrapper: {
    padding: 16,
    maxWidth: 1160,
    width: "100%",
    alignSelf: "center",
  },
  heroBackground: {
    minHeight: 460,
    justifyContent: "center",
    padding: 16,
    overflow: "hidden",
    borderRadius: 16,
  },
  heroOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    borderRadius: 16,
    justifyContent: "center",
    padding: 16,
  },
  heroCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    maxWidth: 480,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
  },
  heroCardDesktop: {
    maxWidth: 500,
    marginLeft: 20,
  },
  heroCardTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text,
    lineHeight: 30,
  },
  heroCardDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
    marginTop: 10,
  },
  heroDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 14,
  },
  hotlineRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  hotlineText: {
    fontSize: 13,
    color: colors.textMuted,
    marginLeft: 8,
  },
  heroCtaBtn: {
    backgroundColor: colors.text,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 10,
  },
  heroCtaBtnText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 14,
  },
  mainContainer: {
    paddingHorizontal: 16,
  },
  sectionBlock: {
    marginTop: 36,
  },
  sectionHeading: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text,
    textAlign: "center",
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
  },
  benefitsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    justifyContent: "space-between",
  },
  benefitCard: {
    width: "100%",
    padding: 18,
    borderRadius: 16,
  },
  benefitIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6,
  },
  benefitDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 19,
  },
  estimatesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "center",
  },
  estimateCard: {
    flex: 1,
    minWidth: 260,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
  },
  estimateBadge: {
    backgroundColor: "#C6ECD4",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  estimateBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#008E44",
  },
  estimateSize: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  estimateIncome: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text,
    marginTop: 6,
  },
  estimatePeriod: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 10,
  },
  estimateDetail: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
  stepsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "space-between",
    marginTop: 10,
  },
  stepItem: {
    flex: 1,
    minWidth: 260,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    textAlign: "center",
  },
  stepNumberBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  stepNumberText: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.primary,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
    marginBottom: 6,
  },
  stepDesc: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
  formContainer: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 24,
    marginTop: 40,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.text,
    textAlign: "center",
  },
  formSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
  },
  formGrid: {
    gap: 14,
  },
  formGroup: {
    gap: 6,
  },
  formGroupFull: {
    gap: 6,
    marginTop: 4,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
  },
  formInput: {
    backgroundColor: "#F8FAF9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
    color: colors.text,
  },
  sizeSegmentRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  sizeSegmentBtn: {
    flex: 1,
    minWidth: 120,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  sizeSegmentBtnActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  sizeSegmentText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
  },
  sizeSegmentTextActive: {
    color: colors.primary,
    fontWeight: "700",
  },
});
