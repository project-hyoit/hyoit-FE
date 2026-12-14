export type PermissionStatus = "granted" | "denied" | "undetermined";

export interface PushRegistrationDeps {
  /** 시뮬레이터나 에뮬레이터에서는 푸시 토큰을 받을 수 없다. */
  isDevice: boolean;
  platform: string;
  /** EAS 프로젝트 ID. 없으면 Expo 푸시 토큰을 발급받을 수 없다. */
  projectId: string | null | undefined;
  getPermission: () => Promise<PermissionStatus>;
  requestPermission: () => Promise<PermissionStatus>;
  getToken: (projectId: string) => Promise<string>;
  register: (request: { token: string; platform: string }) => Promise<void>;
}

export type PushRegistrationResult =
  | { status: "registered"; token: string }
  | { status: "skipped"; reason: "not-device" | "no-project-id" | "permission-denied" };

/**
 * 알림 권한을 확인하고 Expo 푸시 토큰을 받아 서버에 등록한다.
 * 권한을 이미 거부한 사용자에게는 다시 묻지 않는다(OS가 팝업을 막기도 한다).
 */
export async function registerPushToken(
  deps: PushRegistrationDeps,
): Promise<PushRegistrationResult> {
  if (!deps.isDevice) return { status: "skipped", reason: "not-device" };
  if (!deps.projectId) return { status: "skipped", reason: "no-project-id" };

  let permission = await deps.getPermission();
  if (permission === "undetermined") {
    permission = await deps.requestPermission();
  }
  if (permission !== "granted") {
    return { status: "skipped", reason: "permission-denied" };
  }

  const token = await deps.getToken(deps.projectId);
  await deps.register({ token, platform: deps.platform });
  return { status: "registered", token };
}
