import { IconSymbol } from "@/src/shared/ui/IconSymbol";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const helpItems = [
  {
    title: "자녀의 안부 확인하기",
    description: "홈이나 안부 화면에서 자녀가 보낸 안부를 확인하고 답할 수 있어요.",
  },
  {
    title: "카드 맞추기 게임",
    description: "게임 탭에서 같은 그림 카드를 찾는 게임을 쉬움·보통·어려움으로 즐길 수 있어요.",
  },
  {
    title: "알림 설정",
    description: "내 정보의 알림 설정에서 안부와 디데이 알림을 켜고 끌 수 있어요.",
  },
  {
    title: "프로필 변경",
    description: "내 정보에서 이름과 프로필 사진을 바꿀 수 있어요.",
  },
] as const;

export default function ParentHelpPage() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIconButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <IconSymbol name="arrow.left" size={30} color="#34363D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>도움말</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          {helpItems.map((item, index) => (
            <View
              key={item.title}
              style={[styles.item, index === helpItems.length - 1 && styles.lastItem]}
            >
              <View style={styles.iconBox}>
                <IconSymbol name="questionmark" size={20} color="#EF6A2E" />
              </View>
              <View style={styles.textArea}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// 부모 화면은 글자를 자녀 화면보다 크게 쓴다.
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FBFCFE",
  },
  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#ECEEF3",
    paddingHorizontal: 24,
  },
  headerIconButton: {
    position: "absolute",
    left: 24,
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111111",
  },
  content: {
    padding: 24,
  },
  card: {
    width: "100%",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    paddingVertical: 20,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F4F7",
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFF0E8",
    justifyContent: "center",
    alignItems: "center",
  },
  textArea: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  description: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 23,
    color: "#6B7280",
  },
});
