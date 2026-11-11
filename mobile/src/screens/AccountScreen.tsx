import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { updateProfile, logoutUser, clearError } from "../slices/session";
import { Button, Input, Card, ErrorBanner } from "../components/ui";
import { colors } from "../theme/config";
import { formatDateTime } from "../utils/format";

export const AccountScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { user, isLoading, error } = useAppSelector((state) => state.session);

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleSaveProfile = async () => {
    dispatch(clearError());
    setSuccessMsg(null);
    const result = await dispatch(
      updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
      })
    );
    if (updateProfile.fulfilled.match(result)) {
      setSuccessMsg("Đã lưu hồ sơ.");
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 640 }}>
        {/* AVATAR & NAME */}
        <Card style={styles.profileHeaderCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
            </Text>
          </View>
          <Text style={styles.userName}>{user?.full_name || "Người dùng"}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <Text style={styles.userJoin}>
            Thành viên từ: {formatDateTime(user?.created_at)}
          </Text>
        </Card>

        {/* EDIT PROFILE FORM */}
        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>

          {successMsg && (
            <View style={styles.successBanner}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={colors.success}
              />
              <Text style={styles.successText}>{successMsg}</Text>
            </View>
          )}

          {error ? <ErrorBanner message={error} /> : null}

          <Input
            label="Họ tên"
            value={fullName}
            onChangeText={(text) => {
              setFullName(text);
              setSuccessMsg(null);
            }}
            placeholder="Nhập họ và tên"
          />

          <Input
            label="Số điện thoại"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              setSuccessMsg(null);
            }}
            placeholder="Ví dụ: 0912345678"
            keyboardType="phone-pad"
          />

          <Button
            title="Lưu hồ sơ"
            icon="save"
            onPress={handleSaveProfile}
            loading={isLoading}
            size="md"
            style={{ marginTop: 8 }}
          />
        </Card>

        {/* SETTINGS AND LOGOUT */}
        <Card style={styles.actionsCard}>
          <Button
            title="Cài đặt và thông tin"
            variant="outline"
            icon="settings"
            onPress={() => navigation.navigate("Settings")}
            style={{ marginBottom: 12 }}
          />

          <Button
            title="Đăng xuất"
            variant="danger"
            icon="log-out"
            onPress={handleLogout}
          />
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  profileHeaderCard: {
    alignItems: "center",
    padding: 24,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "900",
    color: colors.white,
  },
  userName: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  userEmail: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  userJoin: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 6,
  },
  formCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 14,
  },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.successLight,
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    gap: 6,
  },
  successText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: "700",
  },
  actionsCard: {
    padding: 16,
  },
});

