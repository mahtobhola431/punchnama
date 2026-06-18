import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-brand-950 via-gray-900 to-gray-950 text-white flex flex-col">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <span className="text-2xl font-bold tracking-tight text-brand-400">PunchNama</span>
        <div className="flex gap-3">
          <Link href="/auth/login" className="btn-secondary text-sm">Log in</Link>
          <Link href="/auth/register" className="btn-primary text-sm">Get started</Link>
        </div>
      </nav>

      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight max-w-3xl leading-tight">
          Where <span className="text-brand-400">Influencers</span> &amp; <span className="text-brand-400">Writers</span> Create Together
        </h1>
        <p className="mt-6 text-lg text-gray-300 max-w-xl">
          A secure, private platform for comedy scriptwriting, real-time collaboration, and script licensing.
        </p>
        <div className="mt-10 flex gap-4">
          <Link href="/auth/register" className="btn-primary px-8 py-3 text-base">Start for free</Link>
          <Link href="/marketplace" className="btn-secondary px-8 py-3 text-base text-gray-900">Browse scripts</Link>
        </div>
      </section>

      <footer className="text-center py-6 text-gray-500 text-sm border-t border-white/10">
        &copy; {new Date().getFullYear()} PunchNama. All rights reserved.
      </footer>
    </main>
  );
}
