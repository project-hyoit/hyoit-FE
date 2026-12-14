import * as Location from "expo-location";
import { useEffect, useState } from "react";

import {
  DEFAULT_COORDINATES,
  resolveWeatherCoordinates,
  type Coordinates,
} from "../lib/coordinates";

/** 위치를 못 받으면 이 시간 뒤에 기본 좌표로 넘어가 날씨가 계속 비어 있지 않게 한다. */
const LOCATION_TIMEOUT_MS = 8_000;
/** 이보다 오래된 마지막 위치는 다른 지역일 수 있어 쓰지 않고 새로 측정한다. */
const LAST_KNOWN_MAX_AGE_MS = 30 * 60_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

async function readDeviceCoordinates(): Promise<Coordinates> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return DEFAULT_COORDINATES;

  // 30분 안의 최근 위치가 있으면 바로 쓰고, 없을 때만 새로 측정한다.
  const position =
    (await Location.getLastKnownPositionAsync({
      maxAge: LAST_KNOWN_MAX_AGE_MS,
    })) ??
    (await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }),
      LOCATION_TIMEOUT_MS,
    ));

  return resolveWeatherCoordinates(
    position
      ? { lat: position.coords.latitude, lon: position.coords.longitude }
      : null,
  );
}

/**
 * 날씨에 쓸 좌표를 정한다. 위치 권한을 허용하면 현재 위치(약 1km 단위),
 * 거부하거나 실패하면 서울 좌표를 쓴다. 정해지기 전에는 null이다.
 */
export function useWeatherCoordinates(): Coordinates | null {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);

  useEffect(() => {
    let cancelled = false;

    readDeviceCoordinates()
      .catch(() => DEFAULT_COORDINATES)
      .then((value) => {
        if (!cancelled) setCoordinates(value);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return coordinates;
}
