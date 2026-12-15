import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { BookOpenCheck, Bookmark, Braces, CircuitBoard, Code2, Layers3, LogOut, Menu, Terminal, X } from 'lucide-react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { api, errorMessage, type Field, type User } from './api';

// Fetch data again when the API path or refresh value changes.
export function useResource<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: string }>({ path: null });
  const [version, refresh] = useState(0);
  useEffect(() => {
    if (!path) return;
    let current = true;
    api<T>(path)
      .then(data => { if (current) setState({ path, data }); })
      .catch(error => { if (current) setState({ path, error: errorMessage(error) }); });
    return () => { current = false; };
  }, [path, version]);
  return {
    data: state.path === path ? state.data : undefined,
    error: state.path === path ? state.error : undefined,
    reload: () => refresh(value => value + 1),
  };
}

// Share the current user's login state across the app.
const AuthContext = createContext<{
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
}>({ user: null, loading: true, setUser: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api<{ user: User | null }>('/auth/me')
      .then(result => setUser(result.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);
  return <AuthContext.Provider value={{ user, setUser, loading }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

// Redirect visitors who need to sign in before showing a page.
export function RequireAccount({ admin = false }: { admin?: boolean }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <main className="wrap page"><Loading /></main>;
  if (!user) return <Navigate to="/login" replace state={{ next: location.pathname + location.search }} />;
  if (admin && user.role !== 'ADMIN') {
    return <main className="wrap page"><Empty title="Admin access required" action={<Link className="button" to="/dashboard">My dashboard</Link>} /></main>;
  }
  return <Outlet />;
}

export const fieldIcons = {
  'software-engineering': Layers3,
  'artificial-intelligence': CircuitBoard,
  'web-development': Code2,
  'computer-science': Braces,
};

export function FieldIcon({ slug, size = 22 }: { slug: string; size?: number }) {
  const Icon = fieldIcons[slug as keyof typeof fieldIcons] ?? Terminal;
  return <span className="field-icon"><Icon size={size} strokeWidth={1.7} aria-hidden="true" /></span>;
}

export function Logo() {
  return <Link to="/" className="brand" aria-label="RootLab home">
    <span className="brand-box">
      <BookOpenCheck size={21} strokeWidth={2.2} aria-hidden="true" />
    </span>
    <span>rootlab<span className="brand-dot">.</span></span>
  </Link>;
}

export function HeaderLayout() {
  const { user, setUser, loading } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  async function logout() {
    try {
      await api('/auth/logout', 'POST');
      setUser(null);
      setLogoutError('');
    } catch (error) {
      setLogoutError(errorMessage(error));
    }
  }

  return <>
    <header className="site-header">
      <div className="wrap header-inner">
        <Logo />
        <button type="button" className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="site-nav" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
        <div id="site-nav" className={menuOpen ? 'header-content open' : 'header-content'}>
          <nav aria-label="Main navigation" className="nav-links">
            <NavLink to="/fields">Explore</NavLink>
            <NavLink to="/interview">Interview practice</NavLink>
            <NavLink to="/dashboard">Dashboard</NavLink>
            {user?.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          {!loading && (user ? <div className="account-links">
            <NavLink className="icon-button" to="/bookmarks" title="Bookmarks" aria-label="Bookmarks"><Bookmark size={18} /></NavLink>
            <span className="user-name">{user.name}</span>
            <button className="icon-button" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={18} /></button>
          </div> : <div className="account-links">
            <Link to="/login" className="sign-in">Sign in</Link>
            <Link to="/register" className="button primary button-small">Get started</Link>
          </div>)}
        </div>
      </div>
    </header>
    {logoutError && <div className="wrap"><ErrorNote message={logoutError} /></div>}
    <div className="site-body"><Outlet /></div>
    <footer className="site-footer"><div className="wrap footer-inner"><Logo /><span>Web Programming Final Project</span><Link to="/fields">Explore fields</Link></div></footer>
  </>;
}

export function Loading() {
  return <p className="state muted" role="status">Loading…</p>;
}

export function ErrorNote({ message }: { message?: string }) {
  return message ? <p className="error-note" role="alert">{message}</p> : null;
}

export function Empty({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return <div className="empty panel">
    <h2>{title}</h2>
    {detail && <p className="muted">{detail}</p>}
    {action}
  </div>;
}

export function Breadcrumbs({ field, current }: { field?: Field; current?: string }) {
  return <nav className="crumbs" aria-label="Breadcrumb">
    <Link to="/fields">Explore</Link><span aria-hidden="true">/</span>
    {field && <>{current ? <Link to={'/fields/' + field.slug}>{field.name}</Link> : <span aria-current="page">{field.name}</span>}</>}
    {current && <><span aria-hidden="true">/</span><span aria-current="page">{current}</span></>}
  </nav>;
}

export function PageTitle({ label, title, detail }: { label?: string; title: string; detail?: string }) {
  return <div className="page-title">
    {label && <span className="eyebrow">{label}</span>}
    <h1>{title}</h1>
    {detail && <p className="muted">{detail}</p>}
  </div>;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value));
}
