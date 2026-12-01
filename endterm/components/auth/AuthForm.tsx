"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { useT } from "@/hooks/useLocale";
import { PASSWORD_RULES, validateLogin, validateSignup, type Credentials, type Errors } from "@/lib/validation";
import styles from "@/styles/Auth.module.css";
import { Field } from "../ui/Field";
import { Feedback, Loading } from "../ui/State";

/** Only internal paths are accepted as a return address. */
function safePath(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/dashboard";
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { user, loading, error, login, signup, loginWithGoogle, clearError } = useAuth();
  const router = useRouter();
  const next = safePath(useSearchParams().get("next"));
  const [values, setValues] = useState<Credentials>({ email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Errors<Credentials>>({});
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";
  const t = useT();
  const problem = (key: keyof Credentials) => {
    const found = errors[key];
    return found && t(found);
  };

  useEffect(() => clearError, [clearError]);

  useEffect(() => {
    if (user) router.replace(next);
  }, [user, next, router]);

  if (loading || user) return <Loading label={t("Checking your pass…", "Проверяем пропуск…")} />;

  async function perform(action: () => Promise<boolean>) {
    setBusy(true);
    await action();
    setBusy(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = isSignup ? validateSignup(values) : validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const email = values.email.trim();
    void perform(() => (isSignup ? signup(email, values.password) : login(email, values.password)));
  }

  const input = (key: keyof Credentials, type: string, autoComplete: string) => (
    <input
      type={type}
      name={key}
      autoComplete={autoComplete}
      value={values[key]}
      aria-invalid={Boolean(errors[key])}
      onChange={(e) => setValues({ ...values, [key]: e.target.value })}
    />
  );

  return (
    <form className={`panel ${styles.form}`} onSubmit={submit} noValidate>
      <h1>{isSignup ? t("Open an agency", "Открыть агентство") : t("Agency sign-in", "Вход в агентство")}</h1>
      <Field label="Email" error={problem("email")}>
        {input("email", "email", "email")}
      </Field>
      <Field label={t("Password", "Пароль")} error={problem("password")}>
        {input("password", "password", isSignup ? "new-password" : "current-password")}
      </Field>
      {isSignup && (
        <>
          <ul className={styles.rules} aria-label={t("Password requirements", "Требования к паролю")}>
            {PASSWORD_RULES.map((rule) => {
              const ok = rule.test(values.password);
              return (
                <li key={rule.label.en} className={ok ? styles.ok : ""}>
                  {ok ? "✔" : "○"} {t(rule.label)}
                </li>
              );
            })}
          </ul>
          <Field label={t("Repeat password", "Повторите пароль")} error={problem("confirm")}>
            {input("confirm", "password", "new-password")}
          </Field>
        </>
      )}
      <Feedback error={error} />
      <button type="submit" className="btn btnPrimary" disabled={busy}>
        {busy ? t("One moment…", "Секунду…") : isSignup ? t("Sign up", "Зарегистрироваться") : t("Log in", "Войти")}
      </button>
      <button type="button" className="btn" disabled={busy} onClick={() => void perform(loginWithGoogle)}>
        {t("Continue with Google", "Войти через Google")}
      </button>
      <p className="small muted">
        {isSignup ? t("Already have an agency?", "Уже есть агентство?") : t("No account?", "Нет аккаунта?")}{" "}
        <Link href={`${isSignup ? "/login" : "/signup"}?next=${encodeURIComponent(next)}`}>
          {isSignup ? t("Log in", "Войти") : t("Sign up", "Зарегистрироваться")}
        </Link>
      </p>
    </form>
  );
}
