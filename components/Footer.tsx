import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-surface-container-lowest">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="font-headline-sm text-headline-sm text-on-surface uppercase">WISHORAA</div>
          <div className="font-body-sm text-body-sm text-on-surface-variant">Make Every Wish Unforgettable.</div>
        </div>
        <nav className="flex gap-6 font-body-sm text-body-sm text-on-surface-variant" aria-label="Footer">
          <Link href="/" className="hover:text-primary">Home</Link>
          <Link href="/create" className="hover:text-primary">Create Wish</Link>
          <Link href="/templates" className="hover:text-primary">Templates</Link>
          <Link href="/my-wishes" className="hover:text-primary">My Wishes</Link>
          <Link href="/privacy" className="hover:text-primary">Privacy &amp; Reporting</Link>
        </nav>
        <div className="font-body-sm text-body-sm text-on-surface-variant">© {new Date().getFullYear()} WISHORAA. All rights reserved.</div>
      </div>
    </footer>
  );
}
