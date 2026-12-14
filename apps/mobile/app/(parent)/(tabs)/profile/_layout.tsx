import { Stack } from "expo-router";

// 홈 카드에서 도움말로 바로 들어와도 스택 맨 아래에 내 정보 화면이 깔리게 한다.
// 없으면 내 정보 탭을 다시 눌렀을 때 도움말 화면이 보인다.
export const unstable_settings = {
  initialRouteName: "index",
};

export default function ProfileStackLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
