import {ButtonLink, secondaryButton} from '../components/ui';

export default function NotFound() {
  return <main id="main" className="wrap nf">
    <div className="g hero-meta"><span className="mono m1">404</span></div>
    <div className="g"><h1 className="display">404</h1></div>
    <div className="g hero-body">
      <div className="lead"><p>This page does not exist. Cette page n’existe pas.</p></div>
      <div className="acts"><ButtonLink href="/en">English</ButtonLink><ButtonLink {...secondaryButton} href="/fr">Français</ButtonLink></div>
    </div>
  </main>;
}
