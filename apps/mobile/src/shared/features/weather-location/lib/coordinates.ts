export interface Coordinates {
  lat: number;
  lon: number;
}

/** 위치 권한이 없거나 위치를 못 가져올 때 쓰는 기본 좌표(서울시청). */
export const DEFAULT_COORDINATES: Coordinates = { lat: 37.5665, lon: 126.978 };

/**
 * 날씨는 동네 단위면 충분하다. 소수점 둘째 자리(약 1km)로 반올림해
 * 정밀한 위치를 서버로 보내지 않고, 조금 움직여도 같은 캐시를 쓰게 한다.
 */
export function roundCoordinates({ lat, lon }: Coordinates): Coordinates {
  return {
    lat: Math.round(lat * 100) / 100,
    lon: Math.round(lon * 100) / 100,
  };
}

export function isValidCoordinates(
  value: Partial<Coordinates> | null | undefined,
): value is Coordinates {
  return (
    typeof value?.lat === "number" &&
    typeof value?.lon === "number" &&
    Number.isFinite(value.lat) &&
    Number.isFinite(value.lon) &&
    Math.abs(value.lat) <= 90 &&
    Math.abs(value.lon) <= 180
  );
}

/** 기기 위치가 쓸 수 있으면 반올림해서, 아니면 기본 좌표를 돌려준다. */
export function resolveWeatherCoordinates(
  position: Partial<Coordinates> | null | undefined,
): Coordinates {
  return isValidCoordinates(position)
    ? roundCoordinates(position)
    : DEFAULT_COORDINATES;
}
