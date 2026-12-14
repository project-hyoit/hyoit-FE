import { apiClient, unwrapApiResponse } from "@hyoit/api";
import type { ApiResponse } from "@hyoit/types";

export interface OnlineStatus {
  userId: number;
  online: boolean;
  ttlSeconds: number;
}

/**
 * 서버에 "지금 앱을 쓰고 있음"을 알린다.
 * 서버는 이 값을 짧은 TTL(기본 90초)로 저장하므로 주기적으로 호출해야
 * 가족 화면에서 접속 상태가 "활성"으로 유지된다.
 */
export async function sendHeartbeat(
  client = apiClient,
): Promise<OnlineStatus | undefined> {
  const response = await client.post<ApiResponse<OnlineStatus>>(
    "/api/profile/heartbeat",
  );
  return unwrapApiResponse(response.data);
}
