import { Bookmark, BookOpen, Check, CircleCheck, ClipboardList, MessageSquareText, Play, RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { api, errorMessage, type FieldSummary, type InterviewQuestion, type QuizResult, type Topic, type TopicCard } from './api';
import { Breadcrumbs, Empty, ErrorNote, Loading, PageTitle, useAuth, useResource } from './ui';

export function TopicPage({ view }: { view: 'lesson' | 'quiz' | 'explain' }) {
  const { slug } = useParams();
  const { data: topic, error } = useResource<Topic>('/topics/' + slug);
  if (error) return <main className="wrap page"><ErrorNote message={error} /></main>;
  if (!topic) return <main className="wrap page"><Loading /></main>;

  const basePath = '/topics/' + topic.slug;
  return <main className="wrap page">
    <Breadcrumbs field={topic.field} current={topic.title} />
    <PageTitle title={topic.title} detail={topic.summary} />
    <nav className="study-tabs" aria-label="Lesson sections">
      <NavLink to={basePath} end><BookOpen size={17} /> Lesson</NavLink>
      <NavLink to={basePath + '/quiz'}><ClipboardList size={17} /> Knowledge test</NavLink>
      <NavLink to={basePath + '/explain'}><MessageSquareText size={17} /> Explain mode</NavLink>
    </nav>
    {view === 'lesson' && <Lesson key={topic.id} topic={topic} />}
    {view === 'quiz' && <Quiz key={topic.id} topic={topic} />}
    {view === 'explain' && <AnswerForm key={topic.id} title="Explain the concept" prompt={topic.explainPrompt}
      sample={topic.explainAnswer} points={topic.explainPoints}
      save={responseText => api('/explanations', 'POST', { topicId: topic.id, responseText })} />}
  </main>;
}

function Lesson({ topic }: { topic: Topic }) {
  const { user } = useAuth();
  const location = useLocation();
  const status = useResource<{ bookmarked: boolean; completed: boolean }>(user ? '/me/topics/' + topic.id : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const basePath = '/topics/' + topic.slug;

  async function update(action: 'bookmark' | 'complete') {
    setBusy(true);
    try {
      setError('');
      if (action === 'complete') await api('/me/completions/' + topic.id, 'PUT');
      else await api('/me/bookmarks/' + topic.id, status.data?.bookmarked ? 'DELETE' : 'PUT');
      status.reload();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return <div className="study-layout">
    <article className="panel content-panel">
      <h2>Definition</h2>
      <p>{topic.definition}</p>
      <div className="lesson-example"><h3>Example</h3><p>{topic.example}</p></div>
      <h3>Key terms</h3>
      <ul className="term-list">{topic.keyTerms.map(term => <li key={term}>{term}</li>)}</ul>
      <div className="panel-actions">
        <Link className="button primary" to={basePath + '/quiz'}><Play size={16} /> Start knowledge test</Link>
        {user ? <button className="button" disabled={busy || !status.data || status.data.completed} onClick={() => update('complete')}>
          {status.data?.completed && <Check size={16} />}
          {status.data?.completed ? 'Lesson completed' : 'Mark as read'}
        </button> : <Link className="button" to="/login" state={{ next: location.pathname }}>Sign in to track progress</Link>}
      </div>
      <ErrorNote message={error || status.error} />
    </article>
    <aside className="panel side-panel">
      <h2>Practice this topic</h2>
      <Link className="side-link" to={basePath + '/explain'}><MessageSquareText size={17} /> Explain in your own words</Link>
      <Link className="side-link" to={'/interview?field=' + topic.field.slug + '&topic=' + topic.id}><ClipboardList size={17} /> Interview questions</Link>
      {user
        ? <button className="button bookmark-button" onClick={() => update('bookmark')} disabled={busy || !status.data} aria-pressed={!!status.data?.bookmarked}>
          <Bookmark size={17} fill={status.data?.bookmarked ? 'currentColor' : 'none'} />
          {status.data?.bookmarked ? 'Bookmarked' : 'Bookmark lesson'}
        </button>
        : <Link className="button bookmark-button" to="/login" state={{ next: location.pathname }}><Bookmark size={17} /> Sign in to bookmark</Link>}
    </aside>
  </div>;
}

function Quiz({ topic }: { topic: Topic }) {
  const { user } = useAuth();
  const location = useLocation();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizResult>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const answeredCount = Object.keys(answers).length;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      setResult(await api<QuizResult>('/quiz-attempts', 'POST', {
        topicId: topic.id,
        answers: topic.questions.map(question => ({ questionId: question.id, option: answers[question.id] })),
      }));
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  if (!topic.questions.length) return <Empty title="No quiz questions yet" />;
  return <form className="study-layout" onSubmit={submit}>
    <div className="quiz-questions">
      {topic.questions.map((question, index) => {
        const feedback = result?.feedback.find(item => item.questionId === question.id);
        return <fieldset className="panel question-card" key={question.id} disabled={!!result || busy}>
          <legend className="sr-only">Question {index + 1}</legend>
          <p className="eyebrow">Question {index + 1} of {topic.questions.length}</p>
          <h2>{question.prompt}</h2>
          {question.options.map((option, optionIndex) => {
            const checked = answers[question.id] === optionIndex;
            const correct = feedback?.correctOption === optionIndex;
            const wrong = feedback && checked && !correct;
            return <label className={['option', checked ? 'selected' : '', correct ? 'correct' : '', wrong ? 'incorrect' : ''].join(' ')} key={optionIndex}>
              <input type="radio" name={'question-' + question.id} checked={checked} onChange={() => setAnswers({ ...answers, [question.id]: optionIndex })} />
              <span>{option}</span>{correct && <CircleCheck size={17} aria-label="Correct answer" />}
            </label>;
          })}
        </fieldset>;
      })}
    </div>
    <aside className="panel side-panel quiz-side">
      <h2>{result ? 'Your result' : 'Quiz progress'}</h2>
      <p className="quiz-count" aria-live="polite">{result?.score ?? answeredCount}<span> / {topic.questions.length}</span></p>
      <p className="muted">{result ? 'Correct answers. Your result is saved.' : 'Questions answered'}</p>
      <ErrorNote message={error} />
      {result ? <div className="quiz-buttons">
        <Link className="button primary" to={'/topics/' + topic.slug + '/explain'}>Continue to explain mode</Link>
        <button className="button" type="button" onClick={() => { setAnswers({}); setResult(undefined); window.scrollTo(0, 0); }}><RotateCcw size={15} /> Retry quiz</button>
      </div> : user
        ? <button className="button primary" type="submit" disabled={answeredCount !== topic.questions.length || busy}>{busy ? 'Checking…' : 'Submit answers'}</button>
        : <Link className="button primary" to="/login" state={{ next: location.pathname }}>Sign in to submit</Link>}
    </aside>
  </form>;
}

function AnswerForm({ title, prompt, sample, points, save }: {
  title: string;
  prompt: string;
  sample: string;
  points: string[];
  save: (text: string) => Promise<unknown>;
}) {
  const { user } = useAuth();
  const location = useLocation();
  const [answer, setAnswer] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await save(answer.trim());
      setSaved(true);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return <div className="study-layout answer-layout">
    <form className="panel content-panel" onSubmit={submit}>
      <span className="eyebrow">{title}</span>
      <h2 className="answer-prompt">{prompt}</h2>
      <label className="form-label" htmlFor="practice-answer">Your answer in English</label>
      <textarea id="practice-answer" value={answer} onChange={event => setAnswer(event.target.value)}
        disabled={saved || busy} maxLength={5000} placeholder="Write a short explanation in your own words…" required rows={8} />
      <ErrorNote message={error} />
      <div className="panel-actions">
        {saved ? <>
          <span className="saved-note" role="status"><Check size={17} /> Answer saved</span>
          <button type="button" className="button" onClick={() => { setSaved(false); setAnswer(''); }}>Write another answer</button>
        </> : user
          ? <button className="button primary" disabled={busy || !answer.trim()}>{busy ? 'Saving…' : 'Save and show sample answer'}</button>
          : <Link className="button primary" to="/login" state={{ next: location.pathname + location.search }}>Sign in to save your answer</Link>}
      </div>
    </form>
    <aside className="panel side-panel">
      <h2>Sample answer</h2>
      {saved ? <>
        <p className="sample-answer">{sample}</p>
        <h3>Self-review checklist</h3>
        <ul className="review-list">{points.map(point => <li key={point}><label><input type="checkbox" /> {point}</label></li>)}</ul>
      </> : <p className="muted">Write and save your answer to compare it with an example and check which points you covered.</p>}
    </aside>
  </div>;
}

type InterviewCard = InterviewQuestion & { topic: TopicCard };

export function InterviewPage() {
  const [search, setSearch] = useSearchParams();
  const fields = useResource<FieldSummary[]>('/fields');
  const fieldSlug = search.get('field') || fields.data?.[0]?.slug || '';
  const topicFilter = search.get('topic');
  const questionId = search.get('question');
  const questionPath = '/interview-questions?field=' + encodeURIComponent(fieldSlug)
    + (topicFilter ? '&topicId=' + encodeURIComponent(topicFilter) : '');
  const { data: questions, error } = useResource<InterviewCard[]>(fieldSlug ? questionPath : null);
  const selected = questions?.find(question => String(question.id) === questionId) ?? questions?.[0];

  function selectQuestion(id: string) {
    const next = new URLSearchParams(search);
    next.set('field', fieldSlug);
    next.set('question', id);
    setSearch(next);
  }

  return <main className="wrap page">
    <PageTitle title="Interview practice" detail="Answer introductory interview questions in English and compare your response with a sample." />
    <ErrorNote message={fields.error || error} />
    {fields.data && <div className="panel interview-filters">
      <label className="form-label">Field<select value={fieldSlug} onChange={event => setSearch({ field: event.target.value })}>
        {fields.data.map(field => <option key={field.id} value={field.slug}>{field.name}</option>)}
      </select></label>
      {!!questions?.length && <label className="form-label">Question<select value={selected?.id} onChange={event => selectQuestion(event.target.value)}>
        {questions.map((question, index) => <option key={question.id} value={question.id}>{index + 1}. {question.topic.title} — {question.prompt}</option>)}
      </select></label>}
      {topicFilter && <button className="button" type="button" onClick={() => setSearch({ field: fieldSlug })}>Show all questions in field</button>}
    </div>}
    {selected ? <AnswerForm key={selected.id} title={selected.topic.title} prompt={selected.prompt}
      sample={selected.sampleAnswer} points={selected.keyPoints}
      save={answerText => api('/interview-responses', 'POST', { questionId: selected.id, answerText })} />
      : questions ? <Empty title="No interview questions in this selection" />
      : !error && !fields.error && <Loading />}
  </main>;
}
