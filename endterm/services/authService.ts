/** Firebase Authentication. Components never import Firebase directly. */
import { FirebaseError } from "firebase/app";
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { getLocale, text, tr, type Text } from "@/lib/i18n";

export type { User };

const ERROR_MESSAGES: Record<string, Text> = {
  "auth/invalid-email": text("Invalid email.", "Некорректный email."),
  "auth/missing-password": text("Enter a password.", "Введите пароль."),
  "auth/user-disabled": text("This account is disabled.", "Этот аккаунт отключён."),
  "auth/user-not-found": text("No account with this email.", "Аккаунт с таким email не найден."),
  "auth/wrong-password": text("Wrong email or password.", "Неверный email или пароль."),
  "auth/invalid-credential": text("Wrong email or password.", "Неверный email или пароль."),
  "auth/email-already-in-use": text("An account with this email already exists.", "Аккаунт с таким email уже существует."),
  "auth/weak-password": text("The password is too weak.", "Слишком слабый пароль."),
  "auth/password-does-not-meet-requirements": text("The password does not meet the requirements.", "Пароль не соответствует требованиям."),
  "auth/too-many-requests": text("Too many attempts. Try again later.", "Слишком много попыток. Попробуйте позже."),
  "auth/network-request-failed": text("No network. Check your connection.", "Нет сети. Проверьте подключение."),
  "auth/popup-closed-by-user": text("Google sign-in was cancelled.", "Вход через Google отменён."),
  "auth/cancelled-popup-request": text("Google sign-in was cancelled.", "Вход через Google отменён."),
  "auth/popup-blocked": text("The browser blocked the Google sign-in window.", "Браузер заблокировал окно входа Google."),
  "auth/operation-not-allowed": text("This sign-in method is disabled in the Firebase console.", "Этот способ входа выключен в консоли Firebase."),
  "auth/unauthorized-domain": text("Add this domain in Firebase (Authentication → Settings → Authorized domains).", "Домен не добавлен в Firebase (Authentication → Settings → Authorized domains)."),
};

export function authErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    return ERROR_MESSAGES[error.code]?.[getLocale()] ?? tr(`Sign-in failed (${error.code}).`, `Не удалось войти (${error.code}).`);
  }
  return error instanceof Error ? error.message : tr("Something went wrong.", "Что-то пошло не так.");
}

export function subscribeToAuth(
  onChange: (user: User | null) => void,
  onError: (message: string) => void,
): () => void {
  if (!isFirebaseConfigured) {
    onError(tr("Firebase is not configured: fill in .env.local using .env.example.", "Firebase не настроен: заполните .env.local по образцу .env.example."));
    onChange(null);
    return () => {};
  }

  const auth = getFirebaseAuth();
  // The session survives reloads and browser restarts.
  setPersistence(auth, browserLocalPersistence).catch(() => {});

  return onAuthStateChanged(auth, onChange, (error) => onError(authErrorMessage(error)));
}

export async function signUp(email: string, password: string): Promise<User> {
  const credential = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
  return credential.user;
}

export async function logIn(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  return credential.user;
}

export async function logInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
  return credential.user;
}

export function logOut(): Promise<void> {
  return signOut(getFirebaseAuth());
}
