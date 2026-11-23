import { Suspense } from "react";
import LoginView from "@/components/views/LoginView";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
