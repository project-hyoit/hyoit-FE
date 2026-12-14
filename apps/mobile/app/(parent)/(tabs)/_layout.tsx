import BottomTabBar from "@/src/shared/ui/BottomTabBar";
import { IconSymbol } from "@/src/shared/ui/IconSymbol";
import { useOnlineHeartbeat } from "@/src/shared/features/presence";
import { usePushNotifications } from "@/src/shared/features/push-notifications";
import { router, Tabs } from "expo-router";

const ACTIVE = "#1E90FF";
const INACTIVE = "#D9D9D9";

export default function ParentTabsLayout() {
  useOnlineHeartbeat();
  // 안부·디데이 알림을 누르면 안부 화면으로 이동한다.
  usePushNotifications(() => router.push("/(parent)/(tabs)/check-in"));

  return (
    <Tabs
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "시작",
          tabBarIcon: ({ focused, size }) => (
            <IconSymbol
              name="house.fill"
              size={size}
              color={focused ? ACTIVE : INACTIVE}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="game"
        options={{
          title: "게임",
          tabBarIcon: ({ focused, size }) => (
            <IconSymbol
              name="gamecontroller.fill"
              size={size}
              color={focused ? ACTIVE : INACTIVE}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="check-in"
        options={{
          title: "대화",
          tabBarIcon: ({ focused, size }) => (
            <IconSymbol
              name="text.bubble.fill"
              size={size}
              color={focused ? ACTIVE : INACTIVE}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "내 정보",
          tabBarIcon: ({ focused, size }) => (
            <IconSymbol
              name="person.fill"
              size={size}
              color={focused ? ACTIVE : INACTIVE}
            />
          ),
        }}
      />
    </Tabs>
  );
}
