import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../store";
import { loginUser, registerUser, clearError } from "../slices/session";
import { Button, Input, ErrorBanner } from "../components/ui";
import { colors } from "../theme/config";

export const AuthScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.session);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("demo1@bike.example");
  const [password, setPassword] = useState("Demo12345!");
  const [fullName, setFullName] = useState("");

  const handleSubmit = () => {
    dispatch(clearError());
    if (mode === "login") {
      dispatch(loginUser({ email: email.trim(), password }));
    } else {
      dispatch(
        registerUser({
          email: email.trim(),
          password,
          full_name: fullName.trim(),
        })
      );
    }
  };

  const setDemoAccount = (demoEmail: string) => {
    setMode("login");
    setEmail(demoEmail);
    setPassword("Demo12345!");
    dispatch(clearError());
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Ionicons name="bicycle" size={32} color={colors.primary} />
            </View>
            <Text style={styles.appName}>Bike Rental</Text>
            <Text style={styles.appSlogan}>
              Ứng dụng thuê xe đạp thông minh cho đô thị xanh
            </Text>
          </View>

          <View style={styles.tabRow}>
            <TouchableOpacity
              accessibilityRole="tab"
              accessibilityLabel="Tab Đăng nhập"
              onPress={() => {
                setMode("login");
                dispatch(clearError());
              }}
              style={[styles.tab, mode === "login" && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  mode === "login" && styles.activeTabText,
                ]}
              >
                Đăng nhập
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="tab"
              accessibilityLabel="Tab Đăng ký"
              onPress={() => {
                setMode("register");
                dispatch(clearError());
              }}
              style={[styles.tab, mode === "register" && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  mode === "register" && styles.activeTabText,
                ]}
              >
                Đăng ký
              </Text>
            </TouchableOpacity>
          </View>

          {error ? <ErrorBanner message={error} /> : null}

          {mode === "register" && (
            <Input
              label="Họ tên"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChangeText={setFullName}
            />
          )}

          <Input
            label="Email"
            placeholder="ban@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Mật khẩu"
            placeholder="Tối thiểu 8 ký tự"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            title={mode === "login" ? "Đăng nhập" : "Đăng ký"}
            onPress={handleSubmit}
            loading={isLoading}
            size="lg"
            style={{ marginTop: 8 }}
          />

          <View style={styles.demoSection}>
            <Text style={styles.demoTitle}>Tài khoản mẫu dùng thử:</Text>
            <View style={styles.demoRow}>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.demoChip}
                onPress={() => setDemoAccount("demo1@bike.example")}
              >
                <Text style={styles.demoChipText}>Demo 1 (Đủ 4 trạng thái)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.demoChip}
                onPress={() => setDemoAccount("demo2@bike.example")}
              >
                <Text style={styles.demoChipText}>Demo 2</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.demoChip}
                onPress={() => setDemoAccount("demo3@bike.example")}
              >
                <Text style={styles.demoChipText}>Demo 3</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.demoNote}>Mật khẩu chung: Demo12345!</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    width: "100%",
    maxWidth: 460,
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  appName: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.primary,
  },
  appSlogan: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 4,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: colors.borderLight,
    borderRadius: 10,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: colors.white,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textMuted,
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: "700",
  },
  demoSection: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  demoTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  demoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  demoChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  demoChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  demoNote: {
    fontSize: 12,
    color: colors.textSubtle,
    marginTop: 6,
    fontStyle: "italic",
  },
});
