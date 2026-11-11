import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { TamaguiProvider } from "tamagui";

import { store, useAppDispatch } from "./src/store";
import { config } from "./src/theme/config";
import { restoreSession } from "./src/slices/session";
import { RootNavigator } from "./src/navigation";

function AppContent() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <TamaguiProvider config={config} defaultTheme="light">
        <AppContent />
      </TamaguiProvider>
    </Provider>
  );
}

