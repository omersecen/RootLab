import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/geist';
import '@fontsource/ibm-plex-mono/400.css';
import './styles.css';
import { AccountForm, Bookmarks } from './account';
import { AdminPage } from './admin';
import { Explore, FieldTopics, Home } from './catalog';
import { InterviewPage, TopicPage } from './practice';
import { AuthProvider, Empty, HeaderLayout, Loading, RequireAccount } from './ui';

const Dashboard = lazy(() => import('./dashboard'));

// React Router selects the page based on the URL.
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route element={<HeaderLayout />}>
          <Route index element={<Home />} />
          <Route path="fields" element={<Explore />} />
          <Route path="fields/:slug" element={<FieldTopics />} />
          <Route path="topics/:slug" element={<TopicPage view="lesson" />} />
          <Route path="topics/:slug/quiz" element={<TopicPage view="quiz" />} />
          <Route path="topics/:slug/explain" element={<TopicPage view="explain" />} />
          <Route path="interview" element={<InterviewPage />} />
          <Route path="login" element={<AccountForm key="login" />} />
          <Route path="register" element={<AccountForm key="register" register />} />
          <Route element={<RequireAccount />}>
            <Route path="dashboard" element={<Suspense fallback={<main className="wrap page"><Loading /></main>}><Dashboard /></Suspense>} />
            <Route path="bookmarks" element={<Bookmarks />} />
          </Route>
          <Route element={<RequireAccount admin />}>
            <Route path="admin" element={<AdminPage />} />
          </Route>
          <Route path="*" element={<main className="wrap page"><Empty title="Page not found" action={<Link className="button primary" to="/">Back to home</Link>} /></main>} />
        </Route>
      </Routes>
    </AuthProvider>
  </BrowserRouter>,
);
