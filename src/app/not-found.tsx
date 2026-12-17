import Link from "next/link";

export default function NotFound() {
  return (
    <div className="texture grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="h-display text-8xl text-ruby-600">404</p>
        <h1 className="h-display mt-2 text-3xl">This page wandered off</h1>
        <Link href="/" className="btn-primary mt-8">Back to Bestie</Link>
      </div>
    </div>
  );
}
