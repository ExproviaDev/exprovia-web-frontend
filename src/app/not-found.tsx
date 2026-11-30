import Link from "next/link"

export default function NotFound() {
  return (
    <main id="main" className="sec" tabIndex={-1}>
      <div className="wrap">
        <span className="kick">404</span>
        <h1>Page not found</h1>
        <p>The page you requested is unavailable.</p>
        <Link href="/" className="btn pri">
          Back to homepage
        </Link>
      </div>
    </main>
  )
}
