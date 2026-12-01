/** HTTP client of the ghost API. See README "API" for the contract. */
import { apiQueryString } from "@/lib/ghostQuery";
import { tr, type Locale } from "@/lib/i18n";
import type { CatalogStats, Ghost, GhostPage, GhostQuery } from "@/lib/types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(tr("The catalog is unreachable. Check your connection.", "Нет связи с картотекой. Проверьте интернет."), 0);
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new ApiError(tr("No such ghost in the catalog.", "Такого призрака нет в картотеке."), 404);
    }
    if (response.status === 503) {
      throw new ApiError(tr("You are offline and this data is not saved yet.", "Вы офлайн, а эти данные ещё не сохранены."), 503);
    }
    const message = tr(`The catalog answered with error ${response.status}.`, `Картотека ответила ошибкой ${response.status}.`);
    throw new ApiError(message, response.status);
  }
  return (await response.json()) as T;
}

export function getGhostPage(query: GhostQuery, locale: Locale, signal?: AbortSignal): Promise<GhostPage> {
  const qs = apiQueryString(query, locale);
  return request<GhostPage>(qs ? `/api/ghosts?${qs}` : "/api/ghosts", signal);
}

export function getGhost(id: number, signal?: AbortSignal): Promise<Ghost> {
  return request<Ghost>(`/api/ghosts/${id}`, signal);
}

export async function getGhostsByIds(ids: number[], signal?: AbortSignal): Promise<Ghost[]> {
  const sorted = [...ids].sort((a, b) => a - b);
  const data = await request<{ items: Ghost[] }>(`/api/ghosts?ids=${sorted.join(",")}`, signal);
  return data.items;
}

export function getCatalogStats(signal?: AbortSignal): Promise<CatalogStats> {
  return request<CatalogStats>("/api/ghosts/stats", signal);
}
