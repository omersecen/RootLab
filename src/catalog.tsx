import { BookOpen, Check, SquareCheckBig } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { type Field, type FieldSummary, type TopicCard } from './api';
import { Breadcrumbs, Empty, ErrorNote, FieldIcon, Loading, PageTitle, useResource } from './ui';

function FieldCards() {
  const { data: fields, error } = useResource<FieldSummary[]>('/fields');
  if (error) return <ErrorNote message={error} />;
  if (!fields) return <Loading />;
  return <div className="two-column-grid">
    {fields.map(field => <Link className="field-card panel" key={field.id} to={'/fields/' + field.slug}>
      <FieldIcon slug={field.slug} />
      <div>
        <h3>{field.name}</h3>
        <p className="muted">{field.description}</p>
        <span className="card-meta">{field._count.topics} {field._count.topics === 1 ? 'lesson' : 'lessons'}</span>
      </div>
    </Link>)}
  </div>;
}

export function Home() {
  return <main className="wrap home">
    <section className="hero">
      <div className="hero-copy">
        <h1>Technical learning &amp; interview practice</h1>
        <p>Study computer science and development with short lessons, quizzes and technical interview questions.</p>
        <div className="actions">
          <Link className="button primary" to="/fields"><BookOpen size={17} /> Explore fields</Link>
          <Link className="button" to="/interview">Interview practice</Link>
        </div>
      </div>
    </section>
    <section className="home-fields" aria-labelledby="home-fields">
      <div className="section-heading">
        <h2 id="home-fields">Explore fields</h2>
        <span className="muted home-field-note">Lessons and practice in English</span>
      </div>
      <FieldCards />
    </section>
    <section className="study-flow" aria-label="How to practice">
      <div><BookOpen size={18} /><span>Read a short lesson</span></div>
      <div><SquareCheckBig size={18} /><span>Take a knowledge test</span></div>
      <div><Check size={18} /><span>Explain it in your own words</span></div>
    </section>
  </main>;
}

export function Explore() {
  return <main className="wrap page">
    <PageTitle title="Explore fields" detail="Choose a field to read a lesson, test yourself, or practice explaining a concept." />
    <FieldCards />
  </main>;
}

export function FieldTopics() {
  const { slug } = useParams();
  const { data: field, error } = useResource<Field & { topics: TopicCard[] }>('/fields/' + slug);
  return <main className="wrap page">
    {error ? <ErrorNote message={error} /> : !field ? <Loading /> : <>
      <Breadcrumbs field={field} />
      <div className="field-heading"><FieldIcon slug={field.slug} size={28} /><PageTitle title={field.name} detail={field.description} /></div>
      <div className="section-heading"><h2>Topics</h2><span className="muted">{field.topics.length} lessons</span></div>
      {field.topics.length ? <div className="two-column-grid">
        {field.topics.map(topic => <Link className="topic-card panel" to={'/topics/' + topic.slug} key={topic.id}>
          <BookOpen size={19} className="accent" />
          <h3>{topic.title}</h3>
          <p className="muted">{topic.summary}</p>
        </Link>)}
      </div> : <Empty title="No lessons yet" />}
      <div className="section-actions"><Link className="button" to={'/interview?field=' + field.slug}>Practice {field.name.toLowerCase()} interviews</Link></div>
    </>}
  </main>;
}
