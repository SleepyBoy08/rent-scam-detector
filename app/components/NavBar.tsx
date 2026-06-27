import Link from "next/link";

export default function NavBar() {
    return (
        <div className={"nav-wrapper"}>
          <div className={"top-nav"}>
              <div className={"nav-left"}>
                <img src="/logo.svg" alt="Logo" className={"nav-logo"} />
              </div>

              <div className={"nav-links"}>
                <Link href="/">Home</Link>
                <Link href="/Product">Product</Link>
                <Link href="#">Usecases</Link>
                <Link href="#">Pricing</Link>
              </div>
          </div>
        </div>
    )
}