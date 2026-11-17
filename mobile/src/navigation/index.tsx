<<<<<<< HEAD
import React from "react";
import { View, ActivityIndicator } from "react-native";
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
          backgroundColor: colors.white,
          borderTopColor: "#EAEFEA",
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.03,
          shadowRadius: 6,
          elevation: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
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

export function RootNavigator() {
  const { token } = useAppSelector((state) => state.session);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerStyle: { backgroundColor: colors.white },
          headerTintColor: colors.primary,
          headerTitleStyle: { fontWeight: "800", color: colors.text },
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
=======
import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAppDispatch, useAppSelector } from "../store";
import { restore, signedOut } from "../slices/session";
import { clearPrivate } from "../slices/data";
import { onExpired } from "../services/api";
import { AuthScreen } from "../screens/Auth";
import {
  HomeScreen,
  ModelsScreen,
  ModelScreen,
  StationsScreen,
  StationScreen,
  FavoritesScreen,
} from "../screens/CatalogUpgrade";
import {
  BookingScreen,
  ConfirmScreen,
  RentalsScreen,
  RentalScreen,
} from "../screens/RentalsUpgrade";
import {
  NotificationsScreen,
  SupportScreen,
  CouponsScreen,
  AdminScreen,
} from "../screens/Features";
import { AdviceScreen } from "../screens/Advice";
import { AccountScreen, SettingsScreen } from "../screens/Account";
import { colors } from "../theme/config";
import { Page, Body } from "../components/ui";
const Stack = createNativeStackNavigator(),
  Tabs = createBottomTabNavigator();
const tabItems = [
  ["Home", "Trang chủ", "bicycle-outline", HomeScreen],
  ["Stations", "Trạm xe", "location-outline", StationsScreen],
  ["Rentals", "Đơn thuê", "receipt-outline", RentalsScreen],
  ["Favorites", "Yêu thích", "heart-outline", FavoritesScreen],
  ["Account", "Tài khoản", "person-outline", AccountScreen],
] as const;
function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { minHeight: 68, paddingBottom: 8, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      {tabItems.map(([name, title, icon, component]) => (
        <Tabs.Screen
          key={name}
          name={name}
          component={component}
          options={{
            title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={icon} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tabs.Navigator>
  );
}
export function Navigation() {
  const { user, ready } = useAppSelector((s) => s.session),
    dispatch = useAppDispatch();
  useEffect(() => {
    onExpired(() => {
      dispatch(signedOut());
      dispatch(clearPrivate());
    });
    void dispatch(restore());
  }, [dispatch]);
  if (!ready)
    return (
      <Page>
        <Body>Đang mở ứng dụng…</Body>
      </Page>
    );
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.ground },
          headerTintColor: colors.ink,
          contentStyle: { backgroundColor: colors.ground },
        }}
      >
        {!user ? (
          <>
            <Stack.Screen
              name="Login"
              component={AuthScreen}
              options={{ title: "Bike Rental" }}
            />
            <Stack.Screen
              name="Register"
              component={AuthScreen}
              options={{ title: "Đăng ký" }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Main"
              component={MainTabs}
              options={{ title: "Bike Rental", headerBackVisible: false }}
            />
            <Stack.Screen
              name="Models"
              component={ModelsScreen}
              options={{ title: "Danh sách xe" }}
            />
            <Stack.Screen
              name="Model"
              component={ModelScreen}
              options={{ title: "Chi tiết xe" }}
            />
            <Stack.Screen
              name="Station"
              component={StationScreen}
              options={{ title: "Chi tiết trạm" }}
            />
            <Stack.Screen
              name="Booking"
              component={BookingScreen}
              options={{ title: "Đặt thuê" }}
            />
            <Stack.Screen
              name="Confirm"
              component={ConfirmScreen}
              options={{ title: "Xác nhận" }}
            />
            <Stack.Screen
              name="Rental"
              component={RentalScreen}
              options={{ title: "Chi tiết đơn" }}
            />
            <Stack.Screen
              name="Advice"
              component={AdviceScreen}
              options={{ title: "Tư vấn chọn xe" }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: "Thông tin" }}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ title: "Thông báo" }}
            />
            <Stack.Screen
              name="Support"
              component={SupportScreen}
              options={{ title: "Hỗ trợ" }}
            />
            <Stack.Screen
              name="Coupons"
              component={CouponsScreen}
              options={{ title: "Mã giảm giá" }}
            />
            {user.role === "ADMIN" && (
              <Stack.Screen
                name="Admin"
                component={AdminScreen}
                options={{ title: "Quản trị" }}
              />
            )}
          </>
        )}
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
      </Stack.Navigator>
    </NavigationContainer>
  );
}
<<<<<<< HEAD

export default RootNavigator;

=======
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
