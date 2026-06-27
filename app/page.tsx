import NavBar from "./components/NavBar"; 

export default function Home() {
  return (
    <>
      <div className="grain" />
      
      <NavBar/>

      <div className="frontpage">
        <h1>Welcome to ScamGuard</h1>
        <p>Analyze rental listings with AI.</p>

        <a href="/analyze" className="start-btn">
          Start Analysis
        </a>
      </div>
    </>
  );
}
