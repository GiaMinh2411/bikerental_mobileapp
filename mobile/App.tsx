import React, { useEffect } from "react";
import { Platform } from "react-native";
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

    if (Platform.OS === "web" && typeof document !== "undefined") {
      if (!document.getElementById("unslop-fonts")) {
        const link = document.createElement("link");
        link.id = "unslop-fonts";
        link.rel = "stylesheet";
        link.href =
          "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500;600&display=swap";
        document.head.appendChild(link);
      }

      if (!document.getElementById("unslop-global-css")) {
        const style = document.createElement("style");
        style.id = "unslop-global-css";
        style.textContent = `
          html, body, #root {
            font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            background-color: #F7F7F5;
            color: #181816;
            -webkit-font-smoothing: antialiased;
          }
          * {
            font-variant-numeric: tabular-nums;
          }
        `;
        document.head.appendChild(style);
      }
    }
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
