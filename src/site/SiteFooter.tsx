import { Link } from '../router';
import { BRAND } from '../engine/brand';
import { MARK } from './SiteBar';

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <img className="site-foot-mark" src={MARK} alt="" width="900" height="190" loading="lazy" />
      <nav className="site-foot-nav" aria-label="Maison Portrait">
        <Link to="/booth">Photo booth</Link>
        <Link to="/shop">Shop</Link>
        <a href={BRAND.instagram} target="_blank" rel="noopener">Instagram</a>
      </nav>
      <p className="site-foot-small">© {new Date().getFullYear()} Maison Portrait</p>
    </footer>
  );
}
