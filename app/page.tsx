import Uploader from "./components/uploader/Uploader";
import Head from "next/head";

export default function Home() {
  return (
    <>
      <main className="p-6">
        <Uploader />
      </main>
    </>
  );
}