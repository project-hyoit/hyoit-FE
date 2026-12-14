import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";

import {
  registerDeviceToken,
  unregisterDeviceToken,
} from "@/src/shared/entities/notification";
import { registerPushToken } from "../lib/registerPushToken";
import { unregisterPushTokenWith } from "../lib/unregisterPushToken";

const ANDROID_CHANNEL_ID = "default";

// 앱을 보고 있을 때 도착한 알림도 배너로 보여준다.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** 로그아웃할 때 해제할 수 있도록 이 기기에서 등록한 토큰을 기억한다. */
let registeredToken: string | null = null;
/** 진행 중인 등록 작업. 로그아웃이 등록과 겹치면 끝날 때까지 기다린다. */
let pendingRegistration: Promise<void> | null = null;
/**
 * 이미 처리한 알림 응답. 레이아웃이 다시 마운트돼도(로그아웃 후 재로그인 등)
 * 예전 알림 탭으로 화면이 다시 이동하지 않도록 컴포넌트 밖에 둔다.
 */
const handledResponseIds = new Set<string>();

function getProjectId(): string | undefined {
  return (
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId
  );
}

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: "효잇 알림",
    importance: Notifications.AndroidImportance.HIGH,
  });
}

async function registerThisDevice() {
  // Android 13 이상은 채널이 있어야 권한 팝업이 뜬다.
  await ensureAndroidChannel();

  const result = await registerPushToken({
    isDevice: Device.isDevice,
    platform: Platform.OS,
    projectId: getProjectId(),
    getPermission: async () => (await Notifications.getPermissionsAsync()).status,
    requestPermission: async () =>
      (await Notifications.requestPermissionsAsync()).status,
    getToken: async (projectId) =>
      (await Notifications.getExpoPushTokenAsync({ projectId })).data,
    register: registerDeviceToken,
  });

  if (result.status === "registered") registeredToken = result.token;
}

function startRegistration() {
  const run = registerThisDevice();
  pendingRegistration = run;
  run
    .catch(() => undefined)
    .finally(() => {
      if (pendingRegistration === run) pendingRegistration = null;
    });
  return run;
}

/**
 * 로그아웃 전에(아직 로그인 토큰이 있을 때) 호출해 이 기기로 더 이상 푸시가
 * 가지 않게 한다. 이번 실행에서 등록이 끝나지 않았거나 실패했어도 기기 토큰을
 * 다시 읽어 해제한다. 실패해도 로그아웃은 계속되어야 하므로 에러를 던지지 않는다.
 */
export async function unregisterPushToken(): Promise<void> {
  try {
    await unregisterPushTokenWith({
      knownToken: registeredToken,
      pendingRegistration,
      readKnownToken: () => registeredToken,
      isDevice: Device.isDevice,
      projectId: getProjectId(),
      getPermission: async () => (await Notifications.getPermissionsAsync()).status,
      getToken: async (projectId) =>
        (await Notifications.getExpoPushTokenAsync({ projectId })).data,
      unregister: (token) =>
        unregisterDeviceToken({ token, platform: Platform.OS }),
    });
  } catch {
    // 서버나 기기 오류로 해제하지 못해도 로그아웃은 막지 않는다.
  } finally {
    registeredToken = null;
  }
}

/**
 * 로그인한 화면에서 한 번 호출한다.
 * - 알림 권한을 받고 이 기기의 푸시 토큰을 서버에 등록한다.
 * - 사용자가 알림을 눌러 앱을 열면 onOpenNotification을 부른다.
 */
export function usePushNotifications(onOpenNotification: () => void) {
  const onOpenRef = useRef(onOpenNotification);
  onOpenRef.current = onOpenNotification;
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    // 푸시는 부가 기능이라 실패해도 앱 사용을 막지 않는다.
    startRegistration().catch(() => undefined);
  }, []);

  useEffect(() => {
    // 앱이 꺼져 있을 때 알림을 눌러 연 경우와 켜져 있을 때 누른 경우를 모두 처리한다.
    const id = lastResponse?.notification.request.identifier ?? null;
    if (!id || handledResponseIds.has(id)) return;
    handledResponseIds.add(id);
    // 처리한 응답을 지워, 앱을 다시 띄워도 같은 알림으로 이동하지 않게 한다.
    Notifications.clearLastNotificationResponseAsync().catch(() => undefined);
    onOpenRef.current();
  }, [lastResponse]);
}
