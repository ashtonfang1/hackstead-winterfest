import { Compass } from 'lucide-react';
import { Link } from '../lib/router';
import { PageHead } from '../components/ui';

export function NotFound({ path }: { path: string }) {
  return (
    <>
      <PageHead
        eyebrow="404 · Off the map"
        title="This page is snowed in"
        sub={`No route matches ${path}. The link may be old, or the page moved.`}
      />
      <div className="notfound">
        <Compass size={38} className="ice" />
        <p className="small muted" style={{ maxWidth: '42ch' }}>
          Every working screen has its own address. Use one of these to get back on the road.
        </p>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/" className="btn btn--primary">
            Command centre
          </Link>
          <Link to="/prepare" className="btn">
            Prepare
          </Link>
          <Link to="/guides" className="btn">
            Guides
          </Link>
          <Link to="/settings" className="btn">
            Settings
          </Link>
        </div>
      </div>
    </>
  );
}
