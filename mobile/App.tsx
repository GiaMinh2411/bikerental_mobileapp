<<<<<<< HEAD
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

=======
import React from "react";
import { Provider } from "react-redux";
import { TamaguiProvider } from "tamagui";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { store } from "./src/store";
import { config } from "./src/theme/config";
import { Navigation } from "./src/navigation";
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
export default function App() {
  return (
    <Provider store={store}>
      <TamaguiProvider config={config} defaultTheme="light">
<<<<<<< HEAD
        <AppContent />
=======
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <Navigation />
        </SafeAreaProvider>
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
      </TamaguiProvider>
    </Provider>
  );
}
<<<<<<< HEAD

=======
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
