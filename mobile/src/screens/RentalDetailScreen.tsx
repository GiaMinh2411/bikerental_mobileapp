import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import {
  fetchRentalDetail,
  fetchStations,
  transitionRental,
  extendRentalThunk,
  submitRentalReview,
  clearDataError,
  clearActionMessage,
} from "../slices/data";
import { Button, Card, StatusBadge, ErrorBanner, Input } from "../components/ui";
import { colors } from "../theme/config";
import { formatVND, formatDateTime, getImageUrl } from "../utils/format";

export const RentalDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const rentalId = Number(route.params?.id);

  const {
    currentRental,
    isActionLoading,
    error,
    actionSuccessMessage,
    stations,
  } = useAppSelector((state) => state.data);

  // Pre-pickup inspection checkboxes
  const [brakesChecked, setBrakesChecked] = useState(true);
  const [tiresChecked, setTiresChecked] = useState(true);
  const [bellLightChecked, setBellLightChecked] = useState(true);
  const [helmetChecked, setHelmetChecked] = useState(true);

  // Return inspection checkboxes
  const [returnIntactChecked, setReturnIntactChecked] = useState(true);
  const [returnHelmetChecked, setReturnHelmetChecked] = useState(true);
  const [returnLockedChecked, setReturnLockedChecked] = useState(true);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    "momo" | "vnpay" | "vietqr" | "card"
  >("momo");

  // Rating for completed trips
  const [rating, setRating] = useState(5);
  const [reviewContent, setReviewContent] = useState(
    "Xe đạp chạy rất êm, trạm sạch sẽ và lấy xe nhanh chóng."
  );
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [extendHours, setExtendHours] = useState<number>(1);
  const [selectedReturnStationId, setSelectedReturnStationId] = useState<number>(
    currentRental?.pickup_station_id || 1
  );

  useEffect(() => {
    dispatch(clearDataError());
    dispatch(clearActionMessage());
    if (stations.length === 0) {
      dispatch(fetchStations());
    }
    if (rentalId) {
      dispatch(fetchRentalDetail(rentalId));
    }
  }, [dispatch, rentalId]);

  useEffect(() => {
    if (currentRental?.pickup_station_id) {
      setSelectedReturnStationId(
        currentRental.return_station_id || currentRental.pickup_station_id
      );
    }
    if (currentRental?.review) {
      setRating(currentRental.review.rating);
      setReviewContent(currentRental.review.content);
      setRatingSubmitted(true);
    } else {
      setRatingSubmitted(false);
    }
  }, [currentRental?.id, currentRental?.review?.id]);

  if (isActionLoading && !currentRental) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!currentRental) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.textMuted }}>Không tìm thấy đơn thuê.</Text>
      </View>
    );
  }

  const handleAction = (action: "cancel" | "pickup" | "return") => {
    dispatch(clearDataError());
    dispatch(
      transitionRental({
        id: currentRental.id,
        action,
        options:
          action === "return"
            ? { return_station_id: selectedReturnStationId }
            : undefined,
      })
    );
  };

  const handleExtend = () => {
    dispatch(clearDataError());
    dispatch(extendRentalThunk({ id: currentRental.id, hours: extendHours }));
  };

  const handleSubmitReview = async () => {
    if (!reviewContent.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập vài lời nhận xét về trải nghiệm thuê xe!");
      return;
    }
    const res = await dispatch(
      submitRentalReview({
        id: currentRental.id,
        rating,
        content: reviewContent.trim(),
      })
    );
    if (submitRentalReview.fulfilled.match(res)) {
      setRatingSubmitted(true);
    }
  };

  const imagePath =
    currentRental.bike?.model?.images?.[0]?.path ||
    `/media/bike-${currentRental.bike?.bike_model_id}.webp`;

  const isElectric =
    currentRental.bike?.model?.type_id === 6 ||
    /điện|trợ lực/i.test(currentRental.bike?.model?.type?.name || "");

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ width: "100%", maxWidth: 640 }}>
        {/* SUCCESS MESSAGE */}
        {actionSuccessMessage && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={styles.successText}>{actionSuccessMessage}</Text>
          </View>
        )}

        {/* STATUS CARD */}
        <Card style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View>
              <Text style={styles.rentalCode}>Mã đơn thuê: #{currentRental.id}</Text>
              <Text style={styles.bikeCode}>
                Mã định danh xe: <Text style={{ fontWeight: "600", color: colors.text }}>{currentRental.bike?.code}</Text>
              </Text>
            </View>
            <StatusBadge status={currentRental.status} />
          </View>

          {currentRental.status === "COMPLETED" && (
            <View style={styles.paidBadgeRow}>
              <Ionicons
                name="checkmark-done-circle"
                size={18}
                color={colors.success}
              />
              <Text style={styles.paidBadgeText}>Đã thanh toán mô phỏng</Text>
            </View>
          )}
        </Card>

        {/* BIKE & STATION CARD */}
        <Card style={styles.sectionCard}>
          <View style={styles.bikeRow}>
            <Image
              source={{ uri: getImageUrl(imagePath) }}
              style={styles.bikeThumb}
              resizeMode="contain"
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={styles.typeBadgeRow}>
                <Text style={styles.typeBadgeText}>
                  {isElectric ? "Xe trợ lực điện" : currentRental.bike?.model?.type?.name || "Xe đạp"}
                </Text>
              </View>
              <Text style={styles.bikeName}>
                {currentRental.bike?.model?.name}
              </Text>
              <Text style={styles.bikeBrand}>
                {currentRental.bike?.model?.brand} · Khóa QR Smart Lock
              </Text>
              <Text style={styles.rateText}>
                {formatVND(currentRental.hourly_rate)}/giờ
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* PICKUP STATION */}
          <View style={styles.infoRow}>
            <View style={styles.stationIconCircle}>
              <Ionicons name="log-in" size={16} color={colors.primary} />
            </View>
            <View style={{ marginLeft: 10, flex: 1 }}>
              <Text style={styles.infoLabel}>Trạm nhận xe ban đầu:</Text>
              <Text style={styles.infoValue}>
                {currentRental.pickup?.name}
              </Text>
              <Text style={styles.infoSubAddress}>
                {currentRental.pickup?.address}
              </Text>
            </View>
          </View>

          {/* RETURN STATION */}
          {currentRental.return_station && (
            <View style={[styles.infoRow, { marginTop: 10 }]}>
              <View style={[styles.stationIconCircle, { backgroundColor: "#EFF6FF" }]}>
                <Ionicons name="log-out" size={16} color="#2563EB" />
              </View>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.infoLabel}>Trạm trả xe thực tế:</Text>
                <Text style={styles.infoValue}>
                  {currentRental.return_station.name}
                </Text>
                <Text style={styles.infoSubAddress}>
                  {currentRental.return_station.address}
                </Text>
              </View>
            </View>
          )}
        </Card>

        {/* DETAILED WORKFLOW: WHEN BOOKED (CHUẨN BỊ NHẬN XE) */}
        {currentRental.status === "BOOKED" && (
          <Card style={[styles.sectionCard, styles.workflowCard]}>
            <View style={styles.workflowHeader}>
              <Ionicons name="clipboard" size={20} color={colors.primary} />
              <Text style={styles.workflowTitle}>Biên bản bàn giao & Nhận xe tại trạm</Text>
            </View>

            <Text style={styles.workflowDesc}>
              Vui lòng đến trạm nhận xe, kiểm tra tình trạng xe tại dock và tích xác nhận trước khi mở khóa bắt đầu chuyến đi:
            </Text>

            {/* DOCK LOCATION BADGE */}
            <View style={styles.dockLocationBox}>
              <Ionicons name="pin" size={18} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.dockTitle}>Vị trí dock xe: Trụ #03 (Trạm {currentRental.pickup?.name})</Text>
                <Text style={styles.dockSub}>Mã Smart Lock QR: #{currentRental.bike?.code} · Mã PIN mở nhanh: 8392</Text>
              </View>
            </View>

            {/* PRE-RENTAL CHECKLIST */}
            <View style={styles.checklistWrapper}>
              <Text style={styles.checklistHeading}>Kiểm tra an toàn trước chuyến đi:</Text>

              <TouchableOpacity
                style={styles.checkItem}
                onPress={() => setBrakesChecked(!brakesChecked)}
              >
                <Ionicons
                  name={brakesChecked ? "checkbox" : "square-outline"}
                  size={20}
                  color={brakesChecked ? colors.primary : colors.textMuted}
                />
                <Text style={styles.checkItemText}>
                  Phanh trước & sau hoạt động trơn tru, ăn khớp an toàn
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkItem}
                onPress={() => setTiresChecked(!tiresChecked)}
              >
                <Ionicons
                  name={tiresChecked ? "checkbox" : "square-outline"}
                  size={20}
                  color={tiresChecked ? colors.primary : colors.textMuted}
                />
                <Text style={styles.checkItemText}>
                  Lốp xe đủ áp suất, vành xe quay êm, xích đĩa chuyển số mượt
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkItem}
                onPress={() => setBellLightChecked(!bellLightChecked)}
              >
                <Ionicons
                  name={bellLightChecked ? "checkbox" : "square-outline"}
                  size={20}
                  color={bellLightChecked ? colors.primary : colors.textMuted}
                />
                <Text style={styles.checkItemText}>
                  Chuông báo và đèn phản quang ban đêm sẵn sàng
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkItem}
                onPress={() => setHelmetChecked(!helmetChecked)}
              >
                <Ionicons
                  name={helmetChecked ? "checkbox" : "square-outline"}
                  size={20}
                  color={helmetChecked ? colors.primary : colors.textMuted}
                />
                <Text style={styles.checkItemText}>
                  Đã nhận nón bảo hiểm đạt chuẩn được trang bị tại trạm
                </Text>
              </TouchableOpacity>

              {isElectric && (
                <View style={[styles.checkItem, { backgroundColor: "#F0FDF4" }]}>
                  <Ionicons name="battery-charging" size={20} color={colors.primary} />
                  <Text style={[styles.checkItemText, { color: colors.primary, fontWeight: "700" }]}>
                    Pin Lithium-ion: 96% (Ước tính di chuyển trợ lực 55 km)
                  </Text>
                </View>
              )}
            </View>

            {/* UNLOCK SIMULATION INSTRUCTIONS */}
            <View style={styles.unlockTipBox}>
              <Ionicons name="scan" size={16} color={colors.primary} />
              <Text style={styles.unlockTipText}>
                Hệ thống sẽ gửi tín hiệu mở chốt khóa điện tử Smart Lock khi bạn bấm nút nhận xe bên dưới.
              </Text>
            </View>
          </Card>
        )}

        {/* DETAILED WORKFLOW: WHEN ONGOING (ĐANG TRONG CHUYẾN ĐI & TRẢ XE) */}
        {currentRental.status === "ONGOING" && (
          <Card style={[styles.sectionCard, styles.workflowCard]}>
            <View style={styles.workflowHeader}>
              <Ionicons name="bicycle" size={20} color={colors.primary} />
              <Text style={styles.workflowTitle}>Hành trình chuyến đi & Quy trình trả xe</Text>
            </View>

            {/* LIVE TRIP TRACKER METRICS */}
            <View style={styles.tripTrackerGrid}>
              <View style={styles.tripMetricCard}>
                <Ionicons name="time" size={20} color={colors.primary} />
                <Text style={styles.tripMetricValue}>Đang di chuyển</Text>
                <Text style={styles.tripMetricLabel}>Bắt đầu: {formatDateTime(currentRental.actual_start_at || currentRental.planned_start_at)}</Text>
              </View>
              <View style={styles.tripMetricCard}>
                <Ionicons name="speedometer" size={20} color="#2563EB" />
                <Text style={styles.tripMetricValue}>~5.6 km</Text>
                <Text style={styles.tripMetricLabel}>Quãng đường ước tính</Text>
              </View>
              <View style={styles.tripMetricCard}>
                <Ionicons name="flame" size={20} color="#EA580C" />
                <Text style={styles.tripMetricValue}>~195 kcal</Text>
                <Text style={styles.tripMetricLabel}>Năng lượng tiêu hao</Text>
              </View>
              <View style={styles.tripMetricCard}>
                <Ionicons name="leaf" size={20} color="#059669" />
                <Text style={styles.tripMetricValue}>-1.1 kg CO2</Text>
                <Text style={styles.tripMetricLabel}>Bảo vệ môi trường</Text>
              </View>
            </View>

            {/* RETURN INSTRUCTIONS & CHECKLIST */}
            <View style={styles.checklistWrapper}>
              <Text style={styles.checklistHeading}>Kiểm tra khi đưa xe vào trạm trả:</Text>

              <TouchableOpacity
                style={styles.checkItem}
                onPress={() => setReturnLockedChecked(!returnLockedChecked)}
              >
                <Ionicons
                  name={returnLockedChecked ? "checkbox" : "square-outline"}
                  size={20}
                  color={returnLockedChecked ? colors.primary : colors.textMuted}
                />
                <Text style={styles.checkItemText}>
                  Đã đưa xe vào đúng trụ dock và gạt chốt khóa an toàn (nghe tiếng "Cạch")
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkItem}
                onPress={() => setReturnHelmetChecked(!returnHelmetChecked)}
              >
                <Ionicons
                  name={returnHelmetChecked ? "checkbox" : "square-outline"}
                  size={20}
                  color={returnHelmetChecked ? colors.primary : colors.textMuted}
                />
                <Text style={styles.checkItemText}>
                  Đã đặt lại nón bảo hiểm vào giỏ xe hoặc giá treo tại dock
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkItem}
                onPress={() => setReturnIntactChecked(!returnIntactChecked)}
              >
                <Ionicons
                  name={returnIntactChecked ? "checkbox" : "square-outline"}
                  size={20}
                  color={returnIntactChecked ? colors.primary : colors.textMuted}
                />
                <Text style={styles.checkItemText}>
                  Xe nguyên vẹn, không có sự cố va quẹt hay mất mát linh kiện
                </Text>
              </TouchableOpacity>
            </View>

            {/* PAYMENT METHOD SELECTOR */}
            <View style={styles.paymentSelectorWrapper}>
              <Text style={styles.checklistHeading}>Phương thức thanh toán cước:</Text>
              <View style={styles.paymentMethodsRow}>
                {[
                  { id: "momo", label: "Ví MoMo", icon: "wallet" },
                  { id: "vnpay", label: "VNPay QR", icon: "qr-code" },
                  { id: "vietqr", label: "Chuyển khoản VietQR", icon: "swap-horizontal" },
                  { id: "card", label: "Thẻ ATM/Visa", icon: "card" },
                ].map((pm) => (
                  <TouchableOpacity
                    key={pm.id}
                    style={[
                      styles.paymentMethodChip,
                      selectedPaymentMethod === pm.id && styles.paymentMethodChipActive,
                    ]}
                    onPress={() => setSelectedPaymentMethod(pm.id as any)}
                  >
                    <Ionicons
                      name={pm.icon as any}
                      size={14}
                      color={selectedPaymentMethod === pm.id ? colors.white : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.paymentMethodText,
                        selectedPaymentMethod === pm.id && styles.paymentMethodTextActive,
                      ]}
                    >
                      {pm.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Card>
        )}

        {/* TIME CARD */}
        <Card style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Thời gian thuê xe</Text>

          <View style={styles.timeGrid}>
            <View style={styles.timeCol}>
              <Text style={styles.timeLabel}>Bắt đầu dự kiến</Text>
              <Text style={styles.timeValue}>
                {formatDateTime(currentRental.planned_start_at)}
              </Text>
            </View>
            <View style={styles.timeCol}>
              <Text style={styles.timeLabel}>Kết thúc dự kiến</Text>
              <Text style={styles.timeValue}>
                {formatDateTime(currentRental.planned_end_at)}
              </Text>
            </View>
          </View>

          {currentRental.actual_start_at && (
            <View style={[styles.timeGrid, { marginTop: 10 }]}>
              <View style={styles.timeCol}>
                <Text style={styles.timeLabel}>Bắt đầu thực tế</Text>
                <Text style={[styles.timeValue, { color: colors.primary }]}>
                  {formatDateTime(currentRental.actual_start_at)}
                </Text>
              </View>
              {currentRental.actual_end_at && (
                <View style={styles.timeCol}>
                  <Text style={styles.timeLabel}>Kết thúc thực tế</Text>
                  <Text style={[styles.timeValue, { color: colors.primary }]}>
                    {formatDateTime(currentRental.actual_end_at)}
                  </Text>
                </View>
              )}
            </View>
          )}
        </Card>

        {/* BILLING CARD */}
        <Card style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Bảng kê chi phí thuê xe</Text>

          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Đơn giá theo giờ:</Text>
            <Text style={styles.billingValue}>
              {formatVND(currentRental.hourly_rate)}/giờ
            </Text>
          </View>

          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Chi phí tạm tính (ước lượng):</Text>
            <Text style={styles.billingValue}>
              {formatVND(currentRental.estimated_total)}
            </Text>
          </View>

          {currentRental.discount_amount && currentRental.discount_amount > 0 ? (
            <View style={styles.billingRow}>
              <Text style={[styles.billingLabel, { color: colors.primary }]}>
                Mã ưu đãi ({currentRental.coupon_code}):
              </Text>
              <Text style={[styles.billingValue, { color: colors.primary, fontWeight: "600" }]}>
                -{formatVND(currentRental.discount_amount)}
              </Text>
            </View>
          ) : null}

          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Tiền cọc giữ xe:</Text>
            <Text style={[styles.billingValue, { color: "#008E44", fontWeight: "600" }]}>
              0 đ (Miễn cọc tiền mặt)
            </Text>
          </View>

          {currentRental.final_total !== null && (
            <View style={[styles.billingRow, styles.finalBillingRow]}>
              <Text style={styles.finalTotalLabel}>Tổng cước thực tế đã chốt:</Text>
              <Text style={styles.finalTotalValue}>
                {formatVND(currentRental.final_total)}
              </Text>
            </View>
          )}
        </Card>

        {/* ONGOING EXTENSION & RETURN STATION SELECTOR */}
        {currentRental.status === "ONGOING" && (
          <>
            <Card style={styles.sectionCard}>
              <Text style={styles.cardTitle}>Gia hạn thêm thời gian thuê</Text>
              <Text style={styles.ratingSubtitle}>
                Chuyến đi đang diễn ra đến {formatDateTime(currentRental.planned_end_at)}. Bạn có thể gia hạn thêm thời gian nếu muốn dạo phố lâu hơn.
              </Text>
              <View style={{ flexDirection: "row", gap: 8, marginVertical: 10 }}>
                {[1, 2, 3].map((h) => (
                  <TouchableOpacity
                    key={h}
                    accessibilityRole="button"
                    style={[
                      styles.extendChip,
                      extendHours === h && styles.extendChipActive,
                    ]}
                    onPress={() => setExtendHours(h)}
                  >
                    <Text
                      style={[
                        styles.extendChipText,
                        extendHours === h && styles.extendChipTextActive,
                      ]}
                    >
                      +{h} giờ (+{formatVND(h * currentRental.hourly_rate)})
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Button
                title={`Xác nhận gia hạn +${extendHours} giờ`}
                variant="secondary"
                size="sm"
                icon="time"
                loading={isActionLoading}
                onPress={handleExtend}
              />
            </Card>

            <Card style={styles.sectionCard}>
              <Text style={styles.cardTitle}>Chọn trạm trả xe</Text>
              <Text style={styles.ratingSubtitle}>
                Bạn có thể trả xe tại trạm ban đầu hoặc bất kỳ trạm nào khác trong hệ thống Bike Rental TP.HCM.
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                {stations.map((st) => (
                  <TouchableOpacity
                    key={st.id}
                    accessibilityRole="button"
                    style={[
                      styles.extendChip,
                      selectedReturnStationId === st.id && styles.extendChipActive,
                    ]}
                    onPress={() => setSelectedReturnStationId(st.id)}
                  >
                    <Ionicons
                      name="location"
                      size={13}
                      color={
                        selectedReturnStationId === st.id
                          ? colors.white
                          : colors.primary
                      }
                    />
                    <Text
                      style={[
                        styles.extendChipText,
                        selectedReturnStationId === st.id && styles.extendChipTextActive,
                      ]}
                    >
                      {st.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>
          </>
        )}

        {/* RATING SECTION WHEN COMPLETED */}
        {currentRental.status === "COMPLETED" && (
          <Card style={styles.sectionCard}>
            <Text style={styles.cardTitle}>Đánh giá trải nghiệm chuyến đi</Text>
            {ratingSubmitted ? (
              <View style={styles.ratingThanksBox}>
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                <View style={{ marginLeft: 8, flex: 1 }}>
                  <Text style={styles.ratingThanksText}>Cảm ơn bạn đã đánh giá {rating} sao cho chuyến đi này!</Text>
                  <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
                    "{reviewContent}"
                  </Text>
                </View>
              </View>
            ) : (
              <View>
                <Text style={styles.ratingSubtitle}>Chất lượng xe đạp và điểm trạm phục vụ bạn như thế nào?</Text>
                <View style={styles.starRow}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <TouchableOpacity key={s} onPress={() => setRating(s)}>
                      <Ionicons
                        name={s <= rating ? "star" : "star-outline"}
                        size={28}
                        color={s <= rating ? "#F59E0B" : colors.border}
                      />
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.reviewInputWrap}>
                  <Input
                    label="Nhận xét về xe và trạm lấy xe"
                    value={reviewContent}
                    onChangeText={setReviewContent}
                    placeholder="Chia sẻ cảm nhận về chất lượng xe và trạm..."
                    multiline
                  />
                  <TouchableOpacity
                    style={styles.reviewPresetRow}
                    onPress={() =>
                      setReviewContent(
                        "Xe đạp rất êm, phanh đĩa nhạy, mở khóa QR nhanh chỉ 5 giây."
                      )
                    }
                  >
                    <Text style={styles.reviewPresetText}>
                      Gợi ý nhanh: "Xe đạp rất êm, phanh đĩa nhạy, mở khóa QR nhanh..."
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.submitRatingBtn}
                  onPress={handleSubmitReview}
                >
                  <Text style={styles.submitRatingBtnText}>Gửi đánh giá dịch vụ</Text>
                </TouchableOpacity>
              </View>
            )}
          </Card>
        )}

        {error ? <ErrorBanner message={error} /> : null}

        {/* ACTION BUTTONS */}
        <View style={styles.actionContainer}>
          {currentRental.status === "BOOKED" && (
            <>
              <Button
                title="Nhận xe mô phỏng"
                accessibilityLabel="Nhận xe mô phỏng"
                icon="bicycle"
                loading={isActionLoading}
                onPress={() => handleAction("pickup")}
                size="lg"
                style={{ marginBottom: 10 }}
              />
              <Button
                title="Hủy đơn"
                variant="danger"
                icon="close"
                loading={isActionLoading}
                onPress={() => handleAction("cancel")}
                size="md"
              />
            </>
          )}

          {currentRental.status === "ONGOING" && (
            <Button
              title="Trả xe và thanh toán mô phỏng"
              accessibilityLabel="Trả xe và thanh toán mô phỏng"
              icon="checkmark-done"
              loading={isActionLoading}
              onPress={() => handleAction("return")}
              size="lg"
            />
          )}

          {(currentRental.status === "COMPLETED" ||
            currentRental.status === "CANCELLED") && (
            <Button
              title="Đặt xe khác"
              variant="outline"
              icon="bicycle"
              onPress={() => navigation.navigate("ModelsTab")}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.successLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  successText: {
    color: colors.success,
    fontSize: 14,
    fontWeight: "700",
  },
  statusCard: {
    marginBottom: 14,
    padding: 16,
    borderRadius: 18,
  },
  statusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rentalCode: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  bikeCode: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 2,
  },
  paidBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    backgroundColor: colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: "flex-start",
    gap: 6,
  },
  paidBadgeText: {
    fontSize: 12,
    color: colors.success,
    fontWeight: "700",
  },
  sectionCard: {
    marginBottom: 14,
    padding: 16,
    borderRadius: 18,
  },
  workflowCard: {
    backgroundColor: "#F9FCFA",
    borderColor: "#D2E8DA",
    borderWidth: 1,
  },
  workflowHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  workflowTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  workflowDesc: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
    marginBottom: 12,
  },
  dockLocationBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 14,
  },
  dockTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  dockSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  checklistWrapper: {
    marginBottom: 12,
  },
  checklistHeading: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.white,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(24, 24, 22, 0.08)",
    marginBottom: 6,
  },
  checkItemText: {
    flex: 1,
    fontSize: 12,
    color: colors.text,
    fontWeight: "500",
  },
  unlockTipBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#EFF6FF",
    padding: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  unlockTipText: {
    flex: 1,
    fontSize: 11,
    color: "#1E40AF",
  },
  tripTrackerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 14,
  },
  tripMetricCard: {
    width: "48.5%",
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(24, 24, 22, 0.08)",
    alignItems: "center",
  },
  tripMetricValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginTop: 4,
  },
  tripMetricLabel: {
    fontSize: 10,
    color: colors.textSubtle,
    marginTop: 2,
    textAlign: "center",
  },
  paymentSelectorWrapper: {
    marginTop: 6,
  },
  paymentMethodsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  paymentMethodChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  paymentMethodChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  paymentMethodText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textMuted,
  },
  paymentMethodTextActive: {
    color: colors.white,
    fontWeight: "700",
  },
  bikeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  bikeThumb: {
    width: 80,
    height: 60,
    borderRadius: 10,
    backgroundColor: "#F7F7F5",
  },
  typeBadgeRow: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 2,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.primary,
  },
  bikeName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  bikeBrand: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 2,
  },
  rateText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stationIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  infoLabel: {
    fontSize: 11,
    color: colors.textSubtle,
    fontWeight: "600",
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginTop: 1,
  },
  infoSubAddress: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 10,
  },
  timeGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeCol: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  timeValue: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginTop: 2,
  },
  billingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  finalBillingRow: {
    borderTopWidth: 1,
    borderTopColor: "rgba(24, 24, 22, 0.08)",
    paddingTop: 8,
    marginTop: 6,
  },
  billingLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  billingValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  finalTotalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  finalTotalValue: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.primary,
  },
  ratingSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 8,
  },
  starRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  submitRatingBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  submitRatingBtnText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  ratingThanksBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F0FDF4",
    padding: 12,
    borderRadius: 10,
  },
  ratingThanksText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "700",
  },
  extendChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  extendChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  extendChipText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.text,
  },
  extendChipTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  reviewInputWrap: {
    marginBottom: 12,
  },
  reviewInputLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSubtle,
    marginBottom: 6,
  },
  reviewPresetRow: {
    backgroundColor: colors.surfaceRaised,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reviewPresetText: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: "italic",
  },
  actionContainer: {
    marginTop: 10,
  },
});
