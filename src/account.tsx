import { Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api, errorMessage, type TopicCard, type User } from './api';
import { Empty, ErrorNote, FieldIcon, Loading, PageTitle, useAuth, useResource } from './ui';

export function AccountForm({ register = false }: { register?: boolean }) {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const destination = typeof location.state?.next === 'string' && /^\/(?!\/)/.test(location.state.next)
    ? location.state.next : '/dashboard';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      // Send the form data to the login or register endpoint.
      const result = await api<{ user: User }>(register ? '/auth/register' : '/auth/login', 'POST', body);
      setUser(result.user);
      navigate(destination, { replace: true });
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  if (user) return <Navigate to={destination} replace />;
  return <main className="wrap page account-page">
    <section className="panel content-panel account-panel">
      <PageTitle title={register ? 'Create your account' : 'Sign in'} detail={register ? 'Save your quiz scores, writing practice, and bookmarked lessons.' : 'Pick up where you left off.'} />
      <form className="stack-form" onSubmit={submit}>
        {register && <label className="form-label">Name<input type="text" name="name" autoComplete="name" minLength={2} maxLength={80} required /></label>}
        <label className="form-label">Email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
        <label className="form-label">Password<input type="password" name="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={8} maxLength={72} required /></label>
        <ErrorNote message={error} />
        <button className="button primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      </form>
      <p className="muted account-switch">{register ? 'Already have an account?' : 'New to RootLab?'}{' '}
        <Link to={register ? '/login' : '/register'} state={location.state}>{register ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </section>
  </main>;
}

export function Bookmarks() {
  const { data: topics, error, reload } = useResource<TopicCard[]>('/me/bookmarks');
  const [removeError, setRemoveError] = useState('');
  const [removing, setRemoving] = useState<number>();

  async function remove(id: number) {
    setRemoving(id);
    setRemoveError('');
    try {
      await api('/me/bookmarks/' + id, 'DELETE');
      reload();
    } catch (error) {
      setRemoveError(errorMessage(error));
    } finally {
      setRemoving(undefined);
    }
  }

  return <main className="wrap page">
    <PageTitle title="Bookmarks" detail="Keep lessons you want to read again in one place." />
    <ErrorNote message={error || removeError} />
    {!topics && !error && <Loading />}
    {topics?.length === 0 && <Empty title="No bookmarks yet" action={<Link className="button primary" to="/fields">Browse lessons</Link>} />}
    <div className="grid gap-3">
      {topics?.map(topic => <article className="panel saved-topic" key={topic.id}>
        <FieldIcon slug={topic.field.slug} />
        <div><Link className="bookmark-title" to={'/topics/' + topic.slug}>{topic.title}</Link><p className="muted">{topic.field.name}</p></div>
        <button className="button" disabled={removing !== undefined} onClick={() => remove(topic.id)} aria-label={'Remove bookmark for ' + topic.title}><Trash2 size={16} /> Remove</button>
      </article>)}
    </div>
  </main>;
}
