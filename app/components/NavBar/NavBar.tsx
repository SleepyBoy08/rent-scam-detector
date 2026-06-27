import Link from "next/link";
import LogoutButton from "./LogoutButton";
import styles from "./navBar.module.css";

type NavBarProps = {
  email?: string | null;
};

export default function NavBar({ email }: NavBarProps) {
  return (
    <div className={styles["nav-wrapper"]}>
      <div className={styles["top-nav"]}>
        <div className={styles["nav-left"]}>
          <Link href="/Home">
            <img src="/logo.svg" alt="Logo" className={"nav-logo"} />
          </Link>
        </div>

        <div className={styles["nav-links"]}>
          <Link href="/Home">Home</Link>
          <Link href="/Product">Product</Link>
          <Link href="/Usecases">Usecases</Link>
          <Link href="/Pricing">Pricing</Link>
          {email ? (
            <>
              <span className={styles["nav-user"]}>{email}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/Login">Log in</Link>
              <Link href="/Signup" className={styles["nav-cta"]}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
