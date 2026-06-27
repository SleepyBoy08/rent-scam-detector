import { getSession } from "@/lib/auth";
import NavBar from "./NavBar";

export default async function NavBarWithAuth() {
  const session = await getSession();
  return <NavBar email={session?.email} />;
}
