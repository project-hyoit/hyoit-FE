export type PermissionStatus = "granted" | "denied" | "undetermined";

/**
 * 백엔드는 Firebase(FCM)로 발송하므로 기기의 FCM 토큰을 등록한다.
 * iOS는 기기 토큰이 FCM 토큰이 아닌 APNs 토큰이라 지금 백엔드로는 보낼 수 없어,
 * Firebase iOS 설정을 붙이기 전까지는 Android만 등록한다.
 */
export const PUSH_SUPPORTED_PLATFORMS = ["android"] as const;

export function isPushSupportedPlatform(platform: string): boolean {
  return (PUSH_SUPPORTED_PLATFORMS as readonly string[]).includes(platform);
}

export interface PushRegistrationDeps {
  /** 시뮬레이터나 에뮬레이터에서는 푸시 토큰을 받을 수 없다. */
  isDevice: boolean;
  platform: string;
  getPermission: () => Promise<PermissionStatus>;
  requestPermission: () => Promise<PermissionStatus>;
  /** 기기의 FCM 토큰을 가져온다. */
  getToken: () => Promise<string>;
  register: (request: { token: string; platform: string }) => Promise<void>;
}

export type PushRegistrationResult =
  | { status: "registered"; token: string }
  | {
      status: "skipped";
      reason: "not-device" | "unsupported-platform" | "permission-denied";
    };

/**
 * 알림 권한을 확인하고 기기 FCM 토큰을 받아 서버에 등록한다.
 * 권한을 이미 거부한 사용자에게는 다시 묻지 않는다(OS가 팝업을 막기도 한다).
 */
export async function registerPushToken(
  deps: PushRegistrationDeps,
): Promise<PushRegistrationResult> {
  if (!deps.isDevice) return { status: "skipped", reason: "not-device" };
  if (!isPushSupportedPlatform(deps.platform)) {
    return { status: "skipped", reason: "unsupported-platform" };
  }

  let permission = await deps.getPermission();
  if (permission === "undetermined") {
    permission = await deps.requestPermission();
  }
  if (permission !== "granted") {
    return { status: "skipped", reason: "permission-denied" };
  }

  const token = await deps.getToken();
  await deps.register({ token, platform: deps.platform });
  return { status: "registered", token };
}
