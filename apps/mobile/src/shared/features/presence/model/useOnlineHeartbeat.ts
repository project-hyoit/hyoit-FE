import { useEffect } from "react";
import { AppState, type AppStateStatus } from "react-native";

import { sendHeartbeat } from "@/src/shared/entities/user";

/** 서버 TTL(기본 90초)보다 짧게 잡아야 접속 상태가 끊기지 않는다. */
export const HEARTBEAT_INTERVAL_MS = 60_000;

/**
 * 앱이 화면에 떠 있는 동안 주기적으로 접속 상태를 서버에 알린다.
 * 앱이 백그라운드로 가면 멈추고, 다시 돌아오면 즉시 한 번 보낸 뒤 재개한다.
 */
export function useOnlineHeartbeat() {
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    const beat = () => {
      // 접속 상태는 부가 정보라 실패해도 화면 흐름을 막지 않는다.
      sendHeartbeat().catch(() => undefined);
    };

    const start = () => {
      if (timer) return;
      beat();
      timer = setInterval(beat, HEARTBEAT_INTERVAL_MS);
    };

    const stop = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    };

    const handleAppState = (state: AppStateStatus) => {
      if (state === "active") start();
      else stop();
    };

    if (AppState.currentState === "active") start();
    const subscription = AppState.addEventListener("change", handleAppState);

    return () => {
      subscription.remove();
      stop();
    };
  }, []);
}
