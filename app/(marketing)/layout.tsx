import Link from 'next/link';

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-canvas-border bg-canvas-bg">
        <div className="mx-auto flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="text-xl font-bold text-canvas-text-contrast"
            >
              CryptoHub
            </Link>

            <nav className="hidden md:flex gap-8">
              <Link
                href="/news"
                className="text-sm font-medium text-canvas-text-contrast hover:text-primary-text"
              >
                News
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
