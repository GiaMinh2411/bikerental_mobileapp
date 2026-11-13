import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchFavorites, toggleFavorite } from "../slices/data";
import { BikeCard, EmptyState } from "../components/ui";
import { colors } from "../theme/config";

export const FavoritesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { favorites } = useAppSelector((state) => state.data);
  const { token } = useAppSelector((state) => state.session);

  useEffect(() => {
    if (token) {
      dispatch(fetchFavorites());
    }
  }, [dispatch, token]);

  const numColumns = width >= 1000 ? 3 : width >= 640 ? 2 : 1;
  const cardWidth =
    numColumns === 1 ? "100%" : numColumns === 2 ? "48.5%" : "31.8%";

  if (!token) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={[styles.container, { alignItems: "center" }]}
      >
        <View style={{ width: "100%", maxWidth: 1120 }}>
          <Text style={styles.title}>Danh sách xe yêu thích</Text>
          <Text style={styles.subtitle}>
            Lưu lại những chiếc xe đạp bạn quan tâm để đặt nhanh chóng
          </Text>
          <EmptyState
            title="Chưa đăng nhập"
            description="Vui lòng đăng nhập hoặc tạo tài khoản để xem và quản lý danh sách xe yêu thích của bạn."
            icon="heart-outline"
            actionText="Đăng nhập ngay"
            onAction={() =>
              navigation.navigate("Auth", {
                promptMessage:
                  "Vui lòng đăng nhập để xem danh sách xe yêu thích của bạn.",
              })
            }
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { alignItems: "center" }]}
    >
      <View style={{ width: "100%", maxWidth: 1120 }}>
        <Text style={styles.title}>Danh sách xe yêu thích</Text>
        <Text style={styles.subtitle}>
          Lưu lại những chiếc xe đạp bạn quan tâm để đặt nhanh chóng
        </Text>

        {favorites.length === 0 ? (
          <EmptyState
            title="Chưa có xe yêu thích nào"
            description="Bấm vào biểu tượng trái tim trên thẻ xe để lưu lại vào danh sách yêu thích của bạn."
            icon="heart-outline"
            actionText="Khám phá xe đạp"
            onAction={() => navigation.navigate("ModelsTab")}
          />
        ) : (
          <View style={styles.grid}>
            {favorites.map((model) => (
              <View key={model.id} style={{ width: cardWidth }}>
                <BikeCard
                  model={model}
                  isFavorite={true}
                  onToggleFavorite={() =>
                    dispatch(toggleFavorite({ model, isFavorite: true }))
                  }
                  onPress={() =>
                    navigation.navigate("ModelDetail", { id: model.id })
                  }
                />
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: 20,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});

