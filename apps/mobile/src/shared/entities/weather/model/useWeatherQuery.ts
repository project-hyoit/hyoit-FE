import { useQuery } from "@tanstack/react-query";
import type { WeatherQuery } from "@hyoit/types";
import { getWeather } from "../api/getWeather";

export const weatherQueryKey = ["weather"] as const;

/** docs/architecture/data-policy.md 3-2: 날씨는 3분마다 갱신한다. */
export const WEATHER_REFETCH_INTERVAL_MS = 180_000;

/**
 * query가 null이면(좌표를 아직 정하는 중) 요청하지 않고 기다린다.
 * 좌표가 queryKey에 들어 있어 위치가 바뀌면 즉시 다시 요청한다.
 */
export function useWeatherQuery(query: WeatherQuery | null) {
  return useQuery({
    queryKey: [...weatherQueryKey, query?.lat, query?.lon, query?.date],
    queryFn: () => getWeather(query as WeatherQuery),
    enabled: query !== null,
    staleTime: 0,
    refetchInterval: WEATHER_REFETCH_INTERVAL_MS,
    refetchOnReconnect: true,
  });
}
