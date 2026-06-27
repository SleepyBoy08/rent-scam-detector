"use client";

export default function LogoutButton() {
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/Home";
  }

  return (
    <button type="button" onClick={handleLogout}>
      Log out
    </button>
  );
}
