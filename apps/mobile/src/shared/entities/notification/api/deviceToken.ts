import { apiClient, unwrapApiResponse } from "@hyoit/api";
import type { ApiResponse } from "@hyoit/types";

export interface DeviceTokenRequest {
  /** 기기의 FCM 토큰 */
  token: string;
  /** "android" | "ios" 등 플랫폼 이름 */
  platform?: string;
}

/** 푸시 알림을 받을 기기 토큰을 서버에 등록한다. */
export async function registerDeviceToken(
  request: DeviceTokenRequest,
  client = apiClient,
): Promise<void> {
  const response = await client.post<ApiResponse<null>>(
    "/api/device-tokens",
    request,
  );
  unwrapApiResponse(response.data);
}

/** 로그아웃 등으로 이 기기에서 더 이상 푸시를 받지 않도록 토큰을 해제한다. */
export async function unregisterDeviceToken(
  request: DeviceTokenRequest,
  client = apiClient,
): Promise<void> {
  const response = await client.delete<ApiResponse<null>>(
    "/api/device-tokens",
    { data: request },
  );
  unwrapApiResponse(response.data);
}
