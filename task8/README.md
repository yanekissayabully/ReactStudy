# Lab Inventory — Task 8 (Redux Toolkit)

Task 7 (Next.js, Firebase auth, PWA) refactored so that server data lives in Redux Toolkit instead of TanStack Query.
Everything from earlier tasks still works: auth and protected routes, CRUD, search, filters, sorting, pagination, URL params, dashboard, service worker, offline mode.

## Run

```bash
npm install
cp .env.example .env.local
npm run build && npm start
```

## Structure

| Layer | Files |
| --- | --- |
| Store and Provider | `lib/store/store.ts`, `components/Providers.tsx` |
| Slices | `lib/store/slices/*` |
| Thunks | `lib/store/thunks/*` |
| Selectors | `lib/store/selectors.ts` |
| API service | `services/service.ts`, `lib/api/*` |
| Custom hooks | `hooks/useItemsList.ts`, `useItem.ts`, `useItemActions.ts`, `useDashboard.ts`, `useItemsQuery.ts` |
| UI | `components/*`, `components/views/*` |

Auth stays in `AuthContext`. Temporary UI state (form fields, dashboard filters, busy flags) stays local. URL search params are still the source of truth for list filters, sorting and page.

## Slices

- `items` holds every known item in a `createEntityAdapter` (one copy of each item), a `details` map with status/error/freshness per item id, and the status of the last mutation.
- `itemsList` holds only the ids of the current page, pagination numbers, the query it was loaded for, and request status.
- `dashboard` holds only the ids of all items plus request status.

List and dashboard store ids, not items, so data is never duplicated. Selectors join ids with the entities.

## Thunks

| Thunk | Kind | Slice |
| --- | --- | --- |
| `fetchItemsPage` | list fetching | `itemsList` |
| `fetchAllItems` | list fetching for statistics | `dashboard` |
| `fetchItem` | details fetching | `items` |
| `createItem`, `updateItem`, `deleteItem` | mutations | `items` |
| `refreshAfterReconnect` | refetch active data when the browser goes online | all |

`pending`, `fulfilled` and `rejected` are handled in `extraReducers` of each slice. The `items` slice also reacts to list and dashboard thunks to store the loaded items, and `itemsList`/`dashboard` react to mutations.

### Loading, errors, retries, stale requests

- Each slice remembers the `requestId` of the latest request. A response with another id is ignored, so an old request can never overwrite a newer one.
- Hooks call `request.abort()` in the effect cleanup, so a changed filter or page cancels the previous request.
- Failed requests keep the previous data and store `error`; the UI shows a "Try again" button that re-dispatches the thunk with `force: true`.
- Empty results have their own state in the list view.

### Avoiding unnecessary requests

Each fetch thunk has a `condition`: if the same query was loaded less than 30 seconds ago, no request is made. Returning to a page shows the stored data immediately.

### Refresh after mutations

After `createItem`, `updateItem` or `deleteItem` succeeds, the item is written into the entity store (and its detail entry marked fresh, so no extra request), and `itemsList` and `dashboard` are marked stale. The next time a list or dashboard view mounts it refetches while showing the old data. Deleted items disappear at once because selectors skip ids without an entity.

## Selectors

| Selector | Memoized | Purpose |
| --- | --- | --- |
| `selectItemById`, `selectDetailEntry`, `selectMutation` | no | plain reusable reads |
| `selectItemEntities` | no | adapter selector |
| `selectListItems` | `createSelector` | ids of the current page joined with entities |
| `selectListPage` | `createSelector` | builds the `ItemsPage` object for the UI |
| `selectDashboardItems` | `createSelector` | ids of all items joined with entities |
| `selectDashboardStats` | `createSelector` | filters and computes statistics; recalculated only when items or filters change |

## PWA and offline

Unchanged from task 7: the service worker caches the shell, static assets and `/api/items*`, shows the "viewing saved data" bar and the `/offline` page. When the connection returns, `refreshAfterReconnect` refetches the list, dashboard and open item.
