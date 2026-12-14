import {
  isPushSupportedPlatform,
  type PermissionStatus,
} from "./registerPushToken.ts";

export interface PushUnregistrationDeps {
  /** 이번 실행에서 등록에 성공한 토큰. 아직 등록 전이거나 실패했으면 null. */
  knownToken: string | null;
  /** 진행 중인 등록 작업. 로그아웃이 등록보다 먼저 끝나지 않도록 기다린다. */
  pendingRegistration: Promise<unknown> | null;
  /** 등록 결과를 다시 읽는다(대기 후 값이 생겼을 수 있다). */
  readKnownToken: () => string | null;
  isDevice: boolean;
  platform: string;
  getPermission: () => Promise<PermissionStatus>;
  /** 기기의 FCM 토큰을 가져온다. */
  getToken: () => Promise<string>;
  unregister: (token: string) => Promise<void>;
}

/**
 * 로그아웃 전에 이 기기의 푸시 토큰을 서버에서 해제한다.
 * 이번 실행에서 등록이 끝나지 않았거나 실패했더라도, 서버에는 이전 실행에서
 * 등록한 같은 토큰이 남아 있을 수 있으므로 기기 토큰을 다시 읽어 해제한다.
 * 권한 팝업은 절대 띄우지 않는다.
 */
export async function unregisterPushTokenWith(
  deps: PushUnregistrationDeps,
): Promise<"unregistered" | "skipped"> {
  let token = deps.knownToken;

  if (!token && deps.pendingRegistration) {
    await deps.pendingRegistration.catch(() => undefined);
    token = deps.readKnownToken();
  }

  if (!token) {
    if (!deps.isDevice || !isPushSupportedPlatform(deps.platform)) {
      return "skipped";
    }
    if ((await deps.getPermission()) !== "granted") return "skipped";
    token = await deps.getToken();
  }

  await deps.unregister(token);
  return "unregistered";
}
