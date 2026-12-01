import React from "react";
import { Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { useAppSelector } from "../store";
import { colors } from "../theme/config";

// Screens
import { AuthScreen } from "../screens/AuthScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { ModelsScreen } from "../screens/ModelsScreen";
import { ModelDetailScreen } from "../screens/ModelDetailScreen";
import { StationsScreen } from "../screens/StationsScreen";
import { StationDetailScreen } from "../screens/StationDetailScreen";
import { BookingScreen } from "../screens/BookingScreen";
import { ConfirmRentalScreen } from "../screens/ConfirmRentalScreen";
import { RentalsScreen } from "../screens/RentalsScreen";
import { RentalDetailScreen } from "../screens/RentalDetailScreen";
import { FavoritesScreen } from "../screens/FavoritesScreen";
import { AdviceScreen } from "../screens/AdviceScreen";
import { AccountScreen } from "../screens/AccountScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { PartnerScreen } from "../screens/PartnerScreen";
import { AdminScreen } from "../screens/AdminScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home";

          if (route.name === "Trang chủ") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Trạm xe") {
            iconName = focused ? "location" : "location-outline";
          } else if (route.name === "Đơn thuê") {
            iconName = focused ? "document-text" : "document-text-outline";
          } else if (route.name === "Yêu thích") {
            iconName = focused ? "heart" : "heart-outline";
          } else if (route.name === "Tài khoản") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size || 22} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarStyle: {
          backgroundColor: colors.cardBg,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 56,
          paddingBottom: 6,
          paddingTop: 6,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          marginBottom: 2,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Trang chủ"
        component={HomeScreen}
        options={{ title: "Trang chủ" }}
      />
      <Tab.Screen
        name="Trạm xe"
        component={StationsScreen}
        options={{ title: "Trạm xe" }}
      />
      <Tab.Screen
        name="Đơn thuê"
        component={RentalsScreen}
        options={{ title: "Đơn thuê" }}
      />
      <Tab.Screen
        name="Yêu thích"
        component={FavoritesScreen}
        options={{ title: "Yêu thích" }}
      />
      <Tab.Screen
        name="Tài khoản"
        component={AccountScreen}
        options={{ title: "Tài khoản" }}
      />
    </Tab.Navigator>
  );
}

const webOrigin =
  Platform.OS === "web" && typeof window !== "undefined"
    ? window.location.origin
    : null;

const linking: any = {
  prefixes: Array.from(
    new Set([
      ...(webOrigin ? [webOrigin] : []),
      "http://localhost:8081",
      "http://localhost:8085",
      "http://127.0.0.1:8081",
      "http://127.0.0.1:8085",
      "bikerental://",
    ])
  ),
  config: {
    screens: {
      Main: {
        screens: {
          "Trang chủ": "",
          "Trạm xe": "stations",
          "Đơn thuê": "rentals",
          "Yêu thích": "favorites",
          "Tài khoản": "account",
        },
      },
      Auth: "auth",
      ModelsTab: "models",
      StationsTab: "stations-list",
      ModelDetail: "models/:id",
      StationDetail: "stations/:id",
      Booking: "booking",
      ConfirmRental: "confirm",
      RentalDetail: "rentals/:id",
      Advice: "advice",
      Settings: "settings",
      Partner: "partner",
      Admin: "admin",
    },
  },
};

export function RootNavigator() {
  const { token } = useAppSelector((state) => state.session);

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerStyle: { backgroundColor: colors.cardBg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "600", color: colors.text, fontSize: 16 },
          headerShadowVisible: false,
          headerBackTitle: "Quay lại",
        }}
      >
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Auth"
          component={AuthScreen}
          options={{
            title: "Tài khoản Bike Rental",
            headerShown: true,
          }}
        />
        <Stack.Screen
          name="ModelsTab"
          component={ModelsScreen}
          options={{ headerShown: false, title: "Danh sách xe đạp" }}
        />
        <Stack.Screen
          name="StationsTab"
          component={StationsScreen}
          options={{ title: "Trạm xe đạp" }}
        />
        <Stack.Screen
          name="ModelDetail"
          component={ModelDetailScreen}
          options={{ title: "Chi tiết xe đạp" }}
        />
        <Stack.Screen
          name="StationDetail"
          component={StationDetailScreen}
          options={{ title: "Chi tiết trạm xe" }}
        />
        <Stack.Screen
          name="Booking"
          component={BookingScreen}
          options={{ title: "Đặt thuê xe" }}
        />
        <Stack.Screen
          name="ConfirmRental"
          component={ConfirmRentalScreen}
          options={{ title: "Xác nhận đặt thuê" }}
        />
        <Stack.Screen
          name="RentalDetail"
          component={RentalDetailScreen}
          options={{ title: "Chi tiết đơn thuê" }}
        />
        <Stack.Screen
          name="Advice"
          component={AdviceScreen}
          options={{ title: "AI tư vấn chọn xe" }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: "Cài đặt & Thông tin" }}
        />
        <Stack.Screen
          name="Partner"
          component={PartnerScreen}
          options={{ title: "Hợp tác mở trạm xe đạp" }}
        />
        <Stack.Screen
          name="Admin"
          component={AdminScreen}
          options={{ headerShown: false, title: "Quản trị Bike Rental" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default RootNavigator;

