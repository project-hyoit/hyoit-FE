import { useQuery } from "@tanstack/react-query";
import type { WeatherQuery } from "@hyoit/types";
import { getWeather } from "../api/getWeather";

export const weatherQueryKey = ["weather"] as const;

/** query가 null이면(좌표를 아직 정하는 중) 요청하지 않고 기다린다. */
export function useWeatherQuery(query: WeatherQuery | null) {
  return useQuery({
    queryKey: [...weatherQueryKey, query?.lat, query?.lon, query?.date],
    queryFn: () => getWeather(query as WeatherQuery),
    enabled: query !== null,
  });
}
