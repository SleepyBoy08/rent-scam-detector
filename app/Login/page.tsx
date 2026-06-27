import { Suspense } from "react";
import NavBarWithAuth from "../components/NavBar/NavBarWithAuth";
import AuthForm from "../components/auth/AuthForm";
import styles from "../components/auth/auth.module.css";

export default function LoginPage() {
  return (
    <>
      <div className="grain" />
      <NavBarWithAuth />
      <main className={styles.page}>
        <Suspense>
          <AuthForm mode="login" />
        </Suspense>
      </main>
    </>
  );
}
