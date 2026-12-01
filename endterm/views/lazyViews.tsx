"use client";

/**
 * Code splitting: every page below is a separate chunk loaded with React.lazy
 * and shown through Suspense. Route files in app/ only pick a view from here.
 */
import { lazy, Suspense, type ComponentType } from "react";
import { Loading } from "@/components/ui/State";
import { useT } from "@/hooks/useLocale";

function PageLoading() {
  const t = useT();
  return <Loading label={t("Materializing the page…", "Материализуем страницу…")} />;
}

function lazyView<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  const View = lazy(load) as unknown as ComponentType<P>;
  return function LazyView(props: P) {
    return (
      <Suspense fallback={<PageLoading />}>
        <View {...props} />
      </Suspense>
    );
  };
}

export const Ghosts = lazyView(() => import("./GhostsView"));
export const GhostDetails = lazyView(() => import("./GhostDetailsView"));
export const Places = lazyView(() => import("./PlacesView"));
export const PlaceForm = lazyView(() => import("./PlaceFormView"));
export const Night = lazyView(() => import("./NightView"));
export const NightReport = lazyView(() => import("./NightReportView"));
export const Dashboard = lazyView(() => import("./DashboardView"));
export const Profile = lazyView(() => import("./ProfileView"));
export const Login = lazyView(() => import("./LoginView"));
export const Signup = lazyView(() => import("./SignupView"));
