import { QueryClient } from "@tanstack/react-query";

export const STALE_TIME = 30 * 1000;
export const GC_TIME = 5 * 60 * 1000;

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME,
        gcTime: GC_TIME,
        retry: false,
        networkMode: "always", // run queryFn offline so the service worker can answer
        refetchOnWindowFocus: true,
      },
      mutations: { networkMode: "always" },
    },
  });
}
