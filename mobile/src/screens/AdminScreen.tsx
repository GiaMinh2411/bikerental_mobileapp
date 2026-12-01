import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { loginUser, logoutUser, clearError } from "../slices/session";
import { Button, Card, StatusBadge, ErrorBanner } from "../components/ui";
import { colors, fonts, radii } from "../theme/config";
import api from "../services/api";
import { formatDateTime, formatVND } from "../utils/format";

type AdminTab = "overview" | "rentals" | "bikes" | "partners" | "coupons";

export const AdminScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const { user, token, isLoading: authLoading, error: authError } = useAppSelector(
    (state) => state.session
  );

  // Admin standalone sign-in state
  const [loginEmail, setLoginEmail] = useState("admin@bike.example");
  const [loginPassword, setLoginPassword] = useState("Admin12345!");

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Data slices
  const [stats, setStats] = useState<any>(null);
  const [rentals, setRentals] = useState<any[]>([]);
  const [rentalStatusFilter, setRentalStatusFilter] = useState<string>("ALL");
  const [rentalQuery, setRentalQuery] = useState("");

  const [bikes, setBikes] = useState<any[]>([]);
  const [bikeStatusFilter, setBikeStatusFilter] = useState<"ALL" | "ACTIVE" | "MAINTENANCE">("ALL");
  const [bikeStationFilter, setBikeStationFilter] = useState<number | null>(null);
  const [bikeQuery, setBikeQuery] = useState("");
  const [editingBikeId, setEditingBikeId] = useState<number | null>(null);
  const [editBikePrice, setEditBikePrice] = useState("");
  const [editBikeStationId, setEditBikeStationId] = useState<number>(1);

  const [partners, setPartners] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponTitle, setNewCouponTitle] = useState("");
  const [newCouponValue, setNewCouponValue] = useState("15");
  const [newCouponMax, setNewCouponMax] = useState("40000");

  const isAdmin = Boolean(token && user?.role === "ADMIN");

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [sRes, rRes, bRes, pRes, cRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/rentals", {
          params: {
            status: rentalStatusFilter,
            q: rentalQuery.trim() || undefined,
          },
        }),
        api.get("/admin/bikes", {
          params: {
            status: bikeStatusFilter,
            station_id: bikeStationFilter || undefined,
            q: bikeQuery.trim() || undefined,
          },
        }),
        api.get("/admin/partners"),
        api.get("/admin/coupons"),
      ]);
      setStats(sRes.data);
      setRentals(rRes.data.items || []);
      setBikes(bRes.data.items || []);
      setPartners(pRes.data.items || []);
      setCoupons(cRes.data.items || []);
    } catch (err: any) {
      setFeedback({
        type: "err",
        text: err?.message || "Không thể tải dữ liệu quản trị.",
      });
    } finally {
      setLoading(false);
    }
  }, [isAdmin, rentalStatusFilter, rentalQuery, bikeStatusFilter, bikeStationFilter, bikeQuery]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleAdminLogin = async () => {
    dispatch(clearError());
    await dispatch(loginUser({ email: loginEmail.trim(), password: loginPassword }));
  };

  const handleRentalAction = async (rentalId: number, action: "pickup" | "return" | "cancel") => {
    setActionBusyId(`rental-${rentalId}-${action}`);
    setFeedback(null);
    try {
      await api.post(`/admin/rentals/${rentalId}/${action}`, {});
      setFeedback({
        type: "ok",
        text:
          action === "pickup"
            ? `Đã xác nhận nhận xe hộ cho đơn #${rentalId}.`
            : action === "return"
              ? `Đã hoàn tất trả xe cho đơn #${rentalId}.`
              : `Đã hủy đơn #${rentalId}.`,
      });
      await loadAll();
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Thao tác thất bại." });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleToggleBikeStatus = async (bike: any) => {
    const nextStatus = bike.status === "ACTIVE" ? "MAINTENANCE" : "ACTIVE";
    setActionBusyId(`bike-${bike.id}`);
    setFeedback(null);
    try {
      await api.patch(`/admin/bikes/${bike.id}`, { status: nextStatus });
      setFeedback({
        type: "ok",
        text: `Xe ${bike.code} đã chuyển sang ${nextStatus === "ACTIVE" ? "Sẵn sàng" : "Bảo trì"}.`,
      });
      await loadAll();
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Không thể cập nhật xe." });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSaveBikeEdit = async (bikeId: number) => {
    const price = Number(editBikePrice);
    if (!Number.isFinite(price) || price < 1000) {
      setFeedback({ type: "err", text: "Giá thuê phải từ 1.000 đ/giờ trở lên." });
      return;
    }
    setActionBusyId(`bike-save-${bikeId}`);
    setFeedback(null);
    try {
      await api.patch(`/admin/bikes/${bikeId}`, {
        price_per_hour: Math.round(price),
        station_id: editBikeStationId,
      });
      setEditingBikeId(null);
      setFeedback({ type: "ok", text: `Đã cập nhật trạm và giá cho xe #${bikeId}.` });
      await loadAll();
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Không thể lưu thay đổi." });
    } finally {
      setActionBusyId(null);
    }
  };

  const handlePartnerStatus = async (id: number, status: "ĐÃ DUYỆT" | "TỪ CHỐI") => {
    setActionBusyId(`partner-${id}-${status}`);
    setFeedback(null);
    try {
      const res = await api.patch(`/admin/partners/${id}`, { status });
      setFeedback({
        type: "ok",
        text: res.data?.activationNote
          ? `Hồ sơ #${id} đã chuyển thành ${status}. ${res.data.activationNote}`
          : `Hồ sơ #${id} đã chuyển thành ${status}.`,
      });
      await loadAll();
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Không thể duyệt hồ sơ." });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleToggleCoupon = async (coupon: any) => {
    setActionBusyId(`coupon-${coupon.id}`);
    setFeedback(null);
    try {
      await api.patch(`/admin/coupons/${coupon.id}`, { active: !coupon.active });
      setFeedback({
        type: "ok",
        text: `Mã ${coupon.code} đã ${!coupon.active ? "kích hoạt" : "tạm dừng"}.`,
      });
      await loadAll();
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Không thể cập nhật mã ưu đãi." });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleCreateCoupon = async () => {
    if (!newCouponCode.trim() || !newCouponTitle.trim()) {
      setFeedback({ type: "err", text: "Vui lòng nhập mã và tiêu đề ưu đãi." });
      return;
    }
    setActionBusyId("coupon-create");
    setFeedback(null);
    try {
      await api.post("/admin/coupons", {
        code: newCouponCode.trim().toUpperCase(),
        title: newCouponTitle.trim(),
        description: "Ưu đãi tạo từ trang Quản trị",
        kind: "PERCENT",
        value: Number(newCouponValue) || 10,
        max_discount: Number(newCouponMax) || 30000,
        min_subtotal: 0,
        min_hours: 1,
        electric_only: false,
        active: true,
      });
      setNewCouponCode("");
      setNewCouponTitle("");
      setFeedback({ type: "ok", text: "Đã tạo mã ưu đãi mới." });
      await loadAll();
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Không thể tạo mã ưu đãi." });
    } finally {
      setActionBusyId(null);
    }
  };

  // 1. STANDALONE ADMIN AUTH GATE
  if (!token || !user) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={styles.gateContainer}
      >
        <Card style={styles.gateCard}>
          <View style={styles.adminBadge}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.primary} />
            <Text style={styles.adminBadgeText}>Cổng Quản Trị · Bike Rental</Text>
          </View>
          <Text style={styles.gateTitle}>Đăng nhập Quản trị viên</Text>
          <Text style={styles.gateSub}>
            Trang điều hành tách biệt cho đội ngũ quản lý trạm, đội xe, đơn thuê và hồ sơ đối tác.
          </Text>

          {authError ? <ErrorBanner message={authError} /> : null}

          <Text style={styles.fieldLabel}>Email quản trị</Text>
          <TextInput
            style={styles.textInput}
            value={loginEmail}
            onChangeText={setLoginEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="admin@bike.example"
            placeholderTextColor={colors.textSubtle}
          />

          <Text style={styles.fieldLabel}>Mật khẩu</Text>
          <TextInput
            style={styles.textInput}
            value={loginPassword}
            onChangeText={setLoginPassword}
            secureTextEntry
            placeholder="Mật khẩu quản trị"
            placeholderTextColor={colors.textSubtle}
          />

          <Button
            title="Đăng nhập Quản trị"
            size="lg"
            loading={authLoading}
            onPress={handleAdminLogin}
            style={{ marginTop: 12 }}
          />

          <View style={styles.demoHintBox}>
            <Text style={styles.demoHintText}>
              Tài khoản quản trị mẫu: <Text style={styles.monoInline}>admin@bike.example</Text> · Mật khẩu:{" "}
              <Text style={styles.monoInline}>Admin12345!</Text>
            </Text>
          </View>

          <Button
            title="Quay lại trang khách"
            variant="ghost"
            size="sm"
            onPress={() => navigation.navigate("Main")}
            style={{ marginTop: 10 }}
          />
        </Card>
      </ScrollView>
    );
  }

  // 2. NON-ADMIN ROLE GUARD
  if (user.role !== "ADMIN") {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={styles.gateContainer}
      >
        <Card style={styles.gateCard}>
          <View style={[styles.adminBadge, { backgroundColor: "#FEF2F2", borderColor: "#FECACA" }]}>
            <Ionicons name="lock-closed-outline" size={14} color={colors.error} />
            <Text style={[styles.adminBadgeText, { color: colors.error }]}>
              Không có quyền quản trị
            </Text>
          </View>
          <Text style={styles.gateTitle}>Tài khoản hiện tại là khách hàng</Text>
          <Text style={styles.gateSub}>
            Bạn đang đăng nhập bằng {user.email}. Vui lòng đăng xuất để đăng nhập bằng tài khoản Quản trị viên (admin@bike.example).
          </Text>
          <Button
            title="Đăng xuất để đổi tài khoản Admin"
            variant="danger"
            onPress={() => dispatch(logoutUser())}
            style={{ marginTop: 14 }}
          />
          <Button
            title="Quay lại trang chủ"
            variant="outline"
            onPress={() => navigation.navigate("Main")}
            style={{ marginTop: 10 }}
          />
        </Card>
      </ScrollView>
    );
  }

  const tabs: { key: AdminTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: "overview", label: "Tổng quan", icon: "analytics-outline" },
    { key: "rentals", label: `Đơn thuê (${rentals.length})`, icon: "receipt-outline" },
    { key: "bikes", label: `Đội xe (${bikes.length})`, icon: "bicycle-outline" },
    { key: "partners", label: `Đối tác (${partners.length})`, icon: "briefcase-outline" },
    { key: "coupons", label: `Mã ưu đãi (${coupons.length})`, icon: "pricetag-outline" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* TOP BAR */}
      <View style={styles.topHeader}>
        <View style={[styles.topHeaderInner, isDesktop && styles.topHeaderInnerDesktop]}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Ionicons name="shield-checkmark" size={18} color={colors.white} />
            </View>
            <View>
              <Text style={styles.headerTitle}>Quản trị Bike Rental</Text>
              <Text style={styles.headerSub}>
                {user.full_name} ({user.email})
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Button
              title="Làm mới"
              variant="outline"
              size="sm"
              icon="refresh-outline"
              loading={loading}
              onPress={() => void loadAll()}
            />
            <Button
              title="Trang khách"
              variant="secondary"
              size="sm"
              icon="home-outline"
              onPress={() => navigation.navigate("Main")}
            />
            <Button
              title="Đăng xuất"
              variant="danger"
              size="sm"
              onPress={() => dispatch(logoutUser())}
            />
          </View>
        </View>
      </View>

      {/* TAB BAR */}
      <View style={styles.tabStrip}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabStripInner}
        >
          {tabs.map((t) => {
            const active = activeTab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                accessibilityRole="button"
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => setActiveTab(t.key)}
              >
                <Ionicons
                  name={t.icon}
                  size={15}
                  color={active ? colors.white : colors.textMuted}
                />
                <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* CONTENT */}
      <ScrollView contentContainerStyle={styles.bodyScroll}>
        <View style={styles.bodyInner}>
          {feedback && (
            <View
              style={[
                styles.feedbackBanner,
                feedback.type === "err" ? styles.feedbackErr : styles.feedbackOk,
              ]}
            >
              <Ionicons
                name={feedback.type === "err" ? "alert-circle-outline" : "checkmark-circle-outline"}
                size={16}
                color={feedback.type === "err" ? colors.error : colors.primary}
              />
              <Text
                style={[
                  styles.feedbackText,
                  { color: feedback.type === "err" ? colors.error : colors.primary },
                ]}
              >
                {feedback.text}
              </Text>
            </View>
          )}

          {loading && !stats ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
          ) : null}

          {/* 1. OVERVIEW TAB */}
          {activeTab === "overview" && stats && (
            <View style={{ gap: 16 }}>
              <View style={styles.kpiGrid}>
                <Card style={[styles.kpiCard, isDesktop && styles.kpiCardDesktop]}>
                  <Text style={styles.kpiLabel}>Doanh thu mô phỏng</Text>
                  <Text style={[styles.kpiValue, { color: colors.primary }]}>
                    {formatVND(stats.simulatedRevenue)}
                  </Text>
                  <Text style={styles.kpiMeta}>
                    {stats.completedRentals} đơn đã hoàn thành
                  </Text>
                </Card>

                <Card style={[styles.kpiCard, isDesktop && styles.kpiCardDesktop]}>
                  <Text style={styles.kpiLabel}>Đơn đang vận hành</Text>
                  <Text style={styles.kpiValue}>
                    {stats.ongoingRentals + stats.bookedRentals}
                  </Text>
                  <Text style={styles.kpiMeta}>
                    {stats.ongoingRentals} đang đi · {stats.bookedRentals} đã đặt · {stats.cancelledRentals} hủy
                  </Text>
                </Card>

                <Card style={[styles.kpiCard, isDesktop && styles.kpiCardDesktop]}>
                  <Text style={styles.kpiLabel}>Tình trạng đội xe</Text>
                  <Text style={styles.kpiValue}>
                    {stats.activeBikes}/{stats.totalBikes}
                  </Text>
                  <Text style={styles.kpiMeta}>
                    {stats.maintenanceBikes} xe đang bảo trì · {stats.totalModels} mẫu xe
                  </Text>
                </Card>

                <Card style={[styles.kpiCard, isDesktop && styles.kpiCardDesktop]}>
                  <Text style={styles.kpiLabel}>Đối tác & Ưu đãi</Text>
                  <Text style={styles.kpiValue}>{stats.pendingPartners}</Text>
                  <Text style={styles.kpiMeta}>
                    Hồ sơ chờ duyệt · {stats.activeCoupons} mã đang bật
                  </Text>
                </Card>
              </View>

              <Card>
                <Text style={styles.sectionTitle}>Phân bổ xe tại {stats.totalStations} trạm TP.HCM</Text>
                <View style={styles.stationList}>
                  {stats.stationStats?.map((st: any) => (
                    <View
                      key={st.id}
                      style={[
                        styles.stationStatRow,
                        !isDesktop && { flexDirection: "column", alignItems: "flex-start" },
                      ]}
                    >
                      <View style={isDesktop ? { flex: 1, minWidth: 220 } : { width: "100%" }}>
                        <Text style={styles.stationStatName}>{st.name}</Text>
                        <Text style={styles.stationStatAddr}>{st.address}</Text>
                      </View>
                      <View style={styles.stationMetrics}>
                        <Text style={styles.stationMetricItem}>
                          Tổng: <Text style={styles.monoBold}>{st.totalBikes}</Text>
                        </Text>
                        <Text style={[styles.stationMetricItem, { color: colors.primary }]}>
                          Sẵn sàng: <Text style={styles.monoBold}>{st.activeBikes}</Text>
                        </Text>
                        <Text style={[styles.stationMetricItem, { color: "#B45309" }]}>
                          Bảo trì: <Text style={styles.monoBold}>{st.maintenanceBikes}</Text>
                        </Text>
                        <Text style={styles.stationMetricItem}>
                          Đang thuê: <Text style={styles.monoBold}>{st.ongoingRentals}</Text>
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </Card>
            </View>
          )}

          {/* 2. RENTALS TAB */}
          {activeTab === "rentals" && (
            <View style={{ gap: 12 }}>
              <Card>
                <View style={styles.filterToolbar}>
                  <TextInput
                    style={[styles.searchInput, { flex: 1, minWidth: 220 }]}
                    value={rentalQuery}
                    onChangeText={setRentalQuery}
                    placeholder="Tìm mã đơn, tên khách, email, mã xe..."
                    placeholderTextColor={colors.textSubtle}
                  />
                  <View style={styles.chipsRow}>
                    {[
                      { k: "ALL", label: "Tất cả" },
                      { k: "BOOKED", label: "Đã đặt" },
                      { k: "ONGOING", label: "Đang thuê" },
                      { k: "COMPLETED", label: "Hoàn thành" },
                      { k: "CANCELLED", label: "Đã hủy" },
                    ].map((s) => (
                      <TouchableOpacity
                        key={s.k}
                        accessibilityRole="button"
                        style={[
                          styles.smallChip,
                          rentalStatusFilter === s.k && styles.smallChipActive,
                        ]}
                        onPress={() => setRentalStatusFilter(s.k)}
                      >
                        <Text
                          style={[
                            styles.smallChipText,
                            rentalStatusFilter === s.k && styles.smallChipTextActive,
                          ]}
                        >
                          {s.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </Card>

              {rentals.map((r) => (
                <Card key={r.id}>
                  <View style={styles.rowHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle}>
                        Đơn #{r.id} · {r.bike?.model?.name} ({r.bike?.code})
                      </Text>
                      <Text style={styles.rowMeta}>
                        Khách: {r.user?.full_name} ({r.user?.email}) · Trạm nhận: {r.pickup?.name}
                      </Text>
                      <Text style={styles.rowMeta}>
                        {formatDateTime(r.planned_start_at)} → {formatDateTime(r.planned_end_at)} ·{" "}
                        {formatVND(r.final_total ?? r.estimated_total)}
                      </Text>
                    </View>
                    <StatusBadge status={r.status} />
                  </View>

                  {(r.status === "BOOKED" || r.status === "ONGOING") && (
                    <View style={styles.actionRow}>
                      {r.status === "BOOKED" && (
                        <>
                          <Button
                            title="Nhận xe hộ"
                            size="sm"
                            loading={actionBusyId === `rental-${r.id}-pickup`}
                            onPress={() => void handleRentalAction(r.id, "pickup")}
                          />
                          <Button
                            title="Hủy đơn"
                            variant="danger"
                            size="sm"
                            loading={actionBusyId === `rental-${r.id}-cancel`}
                            onPress={() => void handleRentalAction(r.id, "cancel")}
                          />
                        </>
                      )}
                      {r.status === "ONGOING" && (
                        <Button
                          title="Trả xe hộ"
                          size="sm"
                          loading={actionBusyId === `rental-${r.id}-return`}
                          onPress={() => void handleRentalAction(r.id, "return")}
                        />
                      )}
                    </View>
                  )}
                </Card>
              ))}
            </View>
          )}

          {/* 3. BIKES FLEET TAB */}
          {activeTab === "bikes" && (
            <View style={{ gap: 12 }}>
              <Card>
                <View style={styles.filterToolbar}>
                  <TextInput
                    style={[styles.searchInput, { flex: 1, minWidth: 220 }]}
                    value={bikeQuery}
                    onChangeText={setBikeQuery}
                    placeholder="Tìm mã xe (VD: BIK-001), tên mẫu xe, thương hiệu..."
                    placeholderTextColor={colors.textSubtle}
                  />
                  <View style={styles.chipsRow}>
                    {(
                      [
                        { k: "ALL", label: "Tất cả trạng thái" },
                        { k: "ACTIVE", label: "Sẵn sàng" },
                        { k: "MAINTENANCE", label: "Bảo trì" },
                      ] as const
                    ).map((s) => (
                      <TouchableOpacity
                        key={s.k}
                        accessibilityRole="button"
                        style={[
                          styles.smallChip,
                          bikeStatusFilter === s.k && styles.smallChipActive,
                        ]}
                        onPress={() => setBikeStatusFilter(s.k)}
                      >
                        <Text
                          style={[
                            styles.smallChipText,
                            bikeStatusFilter === s.k && styles.smallChipTextActive,
                          ]}
                        >
                          {s.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {stats?.stationStats && (
                  <View style={[styles.chipsRow, { marginTop: 10 }]}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      style={[
                        styles.smallChip,
                        bikeStationFilter === null && styles.smallChipActive,
                      ]}
                      onPress={() => setBikeStationFilter(null)}
                    >
                      <Text
                        style={[
                          styles.smallChipText,
                          bikeStationFilter === null && styles.smallChipTextActive,
                        ]}
                      >
                        Tất cả trạm
                      </Text>
                    </TouchableOpacity>
                    {stats.stationStats.map((st: any) => (
                      <TouchableOpacity
                        key={st.id}
                        accessibilityRole="button"
                        style={[
                          styles.smallChip,
                          bikeStationFilter === st.id && styles.smallChipActive,
                        ]}
                        onPress={() => setBikeStationFilter(st.id)}
                      >
                        <Text
                          style={[
                            styles.smallChipText,
                            bikeStationFilter === st.id && styles.smallChipTextActive,
                          ]}
                        >
                          {st.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </Card>

              {bikes.slice(0, 60).map((b) => {
                const isEditing = editingBikeId === b.id;
                return (
                  <Card key={b.id}>
                    <View style={styles.rowHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>
                          {b.code} · {b.model?.name}
                        </Text>
                        <Text style={styles.rowMeta}>
                          {b.model?.brand} · {b.model?.type?.name} · Trạm: {b.station?.name} ·{" "}
                          {formatVND(b.price_per_hour)}/h
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusTag,
                          b.status === "ACTIVE" ? styles.statusTagOk : styles.statusTagWarn,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusTagText,
                            { color: b.status === "ACTIVE" ? colors.primary : "#B45309" },
                          ]}
                        >
                          {b.status === "ACTIVE" ? "Sẵn sàng" : "Bảo trì"}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.actionRow}>
                      <Button
                        title={b.status === "ACTIVE" ? "Đưa vào bảo trì" : "Kích hoạt lại"}
                        variant={b.status === "ACTIVE" ? "outline" : "primary"}
                        size="sm"
                        loading={actionBusyId === `bike-${b.id}`}
                        onPress={() => void handleToggleBikeStatus(b)}
                      />
                      <Button
                        title={isEditing ? "Đóng chỉnh sửa" : "Chỉnh giá / trạm"}
                        variant="secondary"
                        size="sm"
                        onPress={() => {
                          if (isEditing) {
                            setEditingBikeId(null);
                          } else {
                            setEditingBikeId(b.id);
                            setEditBikePrice(String(b.price_per_hour));
                            setEditBikeStationId(b.station_id);
                          }
                        }}
                      />
                    </View>

                    {isEditing && (
                      <View style={styles.editBox}>
                        <Text style={styles.fieldLabel}>Đơn giá (đ/giờ)</Text>
                        <TextInput
                          style={styles.textInput}
                          value={editBikePrice}
                          onChangeText={setEditBikePrice}
                          keyboardType="numeric"
                        />
                        <Text style={styles.fieldLabel}>Điều phối sang trạm</Text>
                        <View style={styles.chipsRow}>
                          {(stats?.stationStats || []).map((st: any) => (
                            <TouchableOpacity
                              key={st.id}
                              style={[
                                styles.smallChip,
                                editBikeStationId === st.id && styles.smallChipActive,
                              ]}
                              onPress={() => setEditBikeStationId(st.id)}
                            >
                              <Text
                                style={[
                                  styles.smallChipText,
                                  editBikeStationId === st.id && styles.smallChipTextActive,
                                ]}
                              >
                                {st.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                        <Button
                          title="Lưu thay đổi xe"
                          size="sm"
                          loading={actionBusyId === `bike-save-${b.id}`}
                          onPress={() => void handleSaveBikeEdit(b.id)}
                          style={{ marginTop: 10, alignSelf: "flex-start" }}
                        />
                      </View>
                    )}
                  </Card>
                );
              })}
            </View>
          )}

          {/* 4. PARTNERS TAB */}
          {activeTab === "partners" && (
            <View style={{ gap: 12 }}>
              {partners.length === 0 ? (
                <Card>
                  <Text style={styles.rowMeta}>
                    Chưa có hồ sơ đăng ký đối tác nào trong hệ thống.
                  </Text>
                </Card>
              ) : (
                partners.map((p) => (
                  <Card key={p.id}>
                    <View style={styles.rowHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>
                          {p.kind === "owner"
                            ? `Chủ xe: ${p.contact_name} · ${p.bike_brand} (${p.bike_type})`
                            : `Doanh nghiệp: ${p.business_name}`}
                        </Text>
                        <Text style={styles.rowMeta}>
                          Liên hệ: {p.contact_name} ({p.phone}) ·{" "}
                          {p.kind === "owner"
                            ? `Trạm: ${p.station_label} · Giá đề xuất: ${p.expected_rate} đ/h`
                            : `Địa chỉ: ${p.address} · Quy mô: ${p.scale} xe`}
                        </Text>
                        <Text style={styles.rowMeta}>Ngày gửi: {formatDateTime(p.created_at)}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusTag,
                          p.status === "ĐÃ DUYỆT"
                            ? styles.statusTagOk
                            : p.status === "TỪ CHỐI"
                              ? styles.statusTagErr
                              : styles.statusTagWarn,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusTagText,
                            {
                              color:
                                p.status === "ĐÃ DUYỆT"
                                  ? colors.primary
                                  : p.status === "TỪ CHỐI"
                                    ? colors.error
                                    : "#B45309",
                            },
                          ]}
                        >
                          {p.status}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.actionRow}>
                      <Button
                        title="Duyệt hồ sơ"
                        size="sm"
                        loading={actionBusyId === `partner-${p.id}-ĐÃ DUYỆT`}
                        onPress={() => void handlePartnerStatus(p.id, "ĐÃ DUYỆT")}
                      />
                      <Button
                        title="Từ chối"
                        variant="danger"
                        size="sm"
                        loading={actionBusyId === `partner-${p.id}-TỪ CHỐI`}
                        onPress={() => void handlePartnerStatus(p.id, "TỪ CHỐI")}
                      />
                    </View>
                  </Card>
                ))
              )}
            </View>
          )}

          {/* 5. COUPONS TAB */}
          {activeTab === "coupons" && (
            <View style={{ gap: 12 }}>
              <Card>
                <Text style={styles.sectionTitle}>Tạo mã ưu đãi mới</Text>
                <View style={[styles.filterToolbar, { marginTop: 10 }]}>
                  <TextInput
                    style={[styles.searchInput, { minWidth: 140, flex: 1 }]}
                    value={newCouponCode}
                    onChangeText={setNewCouponCode}
                    autoCapitalize="characters"
                    placeholder="Mã (VD: HE2026)"
                    placeholderTextColor={colors.textSubtle}
                  />
                  <TextInput
                    style={[styles.searchInput, { minWidth: 200, flex: 2 }]}
                    value={newCouponTitle}
                    onChangeText={setNewCouponTitle}
                    placeholder="Mô tả ngắn ưu đãi"
                    placeholderTextColor={colors.textSubtle}
                  />
                  <TextInput
                    style={[styles.searchInput, { width: 90 }]}
                    value={newCouponValue}
                    onChangeText={setNewCouponValue}
                    keyboardType="numeric"
                    placeholder="% giảm"
                    placeholderTextColor={colors.textSubtle}
                  />
                  <TextInput
                    style={[styles.searchInput, { width: 120 }]}
                    value={newCouponMax}
                    onChangeText={setNewCouponMax}
                    keyboardType="numeric"
                    placeholder="Tối đa (đ)"
                    placeholderTextColor={colors.textSubtle}
                  />
                  <Button
                    title="Tạo mã"
                    size="sm"
                    loading={actionBusyId === "coupon-create"}
                    onPress={() => void handleCreateCoupon()}
                  />
                </View>
              </Card>

              {coupons.map((c) => (
                <Card key={c.id}>
                  <View style={styles.rowHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle}>
                        {c.code} · {c.title}
                      </Text>
                      <Text style={styles.rowMeta}>
                        {c.kind === "PERCENT" ? `Giảm ${c.value}%` : `Giảm ${formatVND(c.value)}`} · Tối đa{" "}
                        {formatVND(c.max_discount)} · {c.electric_only ? "Chỉ xe điện" : "Mọi dòng xe"}
                      </Text>
                    </View>
                    <Button
                      title={c.active ? "Tạm dừng" : "Kích hoạt"}
                      variant={c.active ? "outline" : "primary"}
                      size="sm"
                      loading={actionBusyId === `coupon-${c.id}`}
                      onPress={() => void handleToggleCoupon(c)}
                    />
                  </View>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  gateContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  gateCard: {
    width: "100%",
    maxWidth: 460,
    padding: 24,
  },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: colors.primaryLighter,
    borderWidth: 1,
    borderColor: "rgba(0, 132, 61, 0.25)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 12,
  },
  adminBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  gateTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  gateSub: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
    marginTop: 10,
    marginBottom: 6,
  },
  textInput: {
    height: 42,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: 12,
    backgroundColor: colors.cardBg,
    color: colors.text,
    fontSize: 14,
  },
  demoHintBox: {
    marginTop: 14,
    padding: 10,
    borderRadius: radii.control,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  demoHintText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
  monoInline: {
    fontFamily: fonts.mono,
    color: colors.text,
    fontWeight: "600",
  },
  topHeader: {
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  topHeaderInner: {
    width: "100%",
    maxWidth: 1180,
    gap: 12,
  },
  topHeaderInnerDesktop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
  },
  headerSub: {
    fontSize: 12,
    color: colors.textMuted,
  },
  headerActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  tabStrip: {
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tabStripInner: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    maxWidth: 1180,
    alignSelf: "center",
  },
  tabPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.control,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  tabPillTextActive: {
    color: colors.white,
  },
  bodyScroll: {
    padding: 16,
    paddingBottom: 60,
    alignItems: "center",
  },
  bodyInner: {
    width: "100%",
    maxWidth: 1180,
  },
  feedbackBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: radii.control,
    borderWidth: 1,
    marginBottom: 14,
  },
  feedbackOk: {
    backgroundColor: colors.primaryLighter,
    borderColor: "rgba(0, 132, 61, 0.25)",
  },
  feedbackErr: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  kpiCard: {
    width: "100%",
    padding: 16,
  },
  kpiCardDesktop: {
    flex: 1,
    minWidth: 240,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
  },
  kpiValue: {
    fontSize: 24,
    fontWeight: "700",
    fontFamily: fonts.mono,
    color: colors.text,
    marginTop: 6,
  },
  kpiMeta: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  stationList: {
    marginTop: 12,
    gap: 10,
  },
  stationStatRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  stationStatName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  stationStatAddr: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  stationMetrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  stationMetricItem: {
    fontSize: 12,
    color: colors.textMuted,
  },
  monoBold: {
    fontFamily: fonts.mono,
    fontWeight: "700",
    color: colors.text,
  },
  filterToolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    alignItems: "center",
  },
  searchInput: {
    height: 38,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: 10,
    backgroundColor: colors.surfaceRaised,
    color: colors.text,
    fontSize: 13,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  smallChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
  smallChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  smallChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
  },
  smallChipTextActive: {
    color: colors.white,
  },
  rowHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  rowMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 3,
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusTagOk: {
    backgroundColor: colors.primaryLighter,
    borderColor: "rgba(0, 132, 61, 0.25)",
  },
  statusTagWarn: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
  },
  statusTagErr: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  statusTagText: {
    fontSize: 11,
    fontWeight: "700",
  },
  editBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
});
