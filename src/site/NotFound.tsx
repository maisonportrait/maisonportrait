import { useEffect } from 'react';
import { Link } from '../router';
import { IconArrow } from '../ui/icons';
import { SiteBar } from './SiteBar';

export function NotFound() {
  useEffect(() => { document.title = 'Not found | Maison Portrait'; }, []);
  return (
    <div className="site">
      <SiteBar />
      <main className="lost">
        <img className="lost-face" src="/brand/face-ink.webp" alt="" width="712" height="712" />
        <h1 className="lost-title">This page is not here.</h1>
        <p className="lost-text">The link may be old, or it may be missing a letter.</p>
        <Link to="/" className="btn btn-primary">GO HOME <IconArrow /></Link>
      </main>
    </div>
  );
}
