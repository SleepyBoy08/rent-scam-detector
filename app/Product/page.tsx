import Uploader from "../components/uploader/Uploader";
import NavBarWithAuth from "../components/NavBar/NavBarWithAuth";

export default function ProductPage() {
  return (
    <>
      <div className="grain" />
      <NavBarWithAuth />
      <main className="p-6">
        <Uploader />
      </main>
    </>
  );
}