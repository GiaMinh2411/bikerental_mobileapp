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
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.03,
          shadowRadius: 6,
          elevation: 4,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "700",
        },
        headerStyle: {
          backgroundColor: colors.white,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: "#F0F4F1",
        },
        headerTitleStyle: {
          fontWeight: "800",
          fontSize: 17,
          color: colors.text,
        },
        headerTintColor: colors.primary,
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
  const { token, isRestoring } = useAppSelector((state) => state.session);

  if (isRestoring) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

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
          options={{ title: "Danh sách xe đạp" }}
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
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default RootNavigator;

