import Link from 'next/link';
import {ink, muted, primaryButton} from '../components/ui';

export default function NotFound() {
  return <main className="mx-auto grid min-h-[60vh] max-w-[640px] place-content-center gap-4 px-6 text-center">
    <h1 className={`m-0 text-[clamp(2.4rem,6vw,4rem)] font-extrabold tracking-[-.06em] ${ink}`}>404</h1>
    <p className={`m-0 ${muted}`}>This page does not exist. Cette page n’existe pas.</p>
    <div className="flex justify-center gap-3"><Link className={primaryButton} href="/en">English</Link><Link className={primaryButton} href="/fr">Français</Link></div>
  </main>;
}
