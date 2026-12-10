import { Bookmark, BookOpen, ClipboardList, MessageSquareText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { type FieldSummary, type TopicCard } from './api';
import { ErrorNote, FieldIcon, formatDate, Loading, PageTitle, useResource } from './ui';

interface Attempt {
  id: number;
  score: number;
  total: number;
  createdAt: string;
  topic: TopicCard;
}

interface Progress {
  fields: (FieldSummary & { completed: number })[];
  completed: { topic: TopicCard; createdAt: string }[];
  recentAttempts: Attempt[];
  quizCount: number;
  bookmarks: number;
  revisit: Attempt[];
  explanations: { id: number; responseText: string; createdAt: string; topic: TopicCard }[];
  interviewResponses: { id: number; answerText: string; createdAt: string; question: { prompt: string; topic: TopicCard } }[];
}

export default function Dashboard() {
  const { data, error } = useResource<Progress>('/me/progress');
  if (error) return <main className="wrap page"><ErrorNote message={error} /></main>;
  if (!data) return <main className="wrap page"><Loading /></main>;

  const { fields, completed, recentAttempts, quizCount, bookmarks, revisit, explanations, interviewResponses } = data;
  const maxLessons = fields.reduce((sum, field) => sum + field._count.topics, 0);
  const stats = [
    { title: 'Lessons completed', value: completed.length + ' / ' + maxLessons, icon: BookOpen },
    { title: 'Quiz attempts', value: quizCount, icon: ClipboardList },
    { title: 'Written responses', value: explanations.length + interviewResponses.length, icon: MessageSquareText },
    { title: 'Bookmarked lessons', value: bookmarks, icon: Bookmark },
  ];
  const chart = [...recentAttempts].reverse().map((attempt, index) => ({
    attempt: quizCount - recentAttempts.length + index + 1,
    score: Math.round(attempt.score / attempt.total * 100),
  }));

  return <main className="wrap page dashboard">
    <PageTitle title="My dashboard" detail="See what you’ve studied and where to practice next." />
    <div className="dashboard-stats grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map(({ title, value, icon: Icon }) => <div className="panel stat" key={title}><Icon size={19} /><strong>{value}</strong><span>{title}</span></div>)}
    </div>
    <div className="dashboard-grid">
      <section className="panel content-panel">
        <h2>Progress by field</h2>
        <div className="field-progress-list">{fields.map(field => <div className="field-progress" key={field.id}>
          <FieldIcon slug={field.slug} size={17} />
          <div><Link to={'/fields/' + field.slug}>{field.name}</Link>
            <progress value={field.completed} max={Math.max(1, field._count.topics)} aria-label={field.name + ' progress'} />
          </div>
          <span>{field.completed}/{field._count.topics}</span>
        </div>)}</div>
      </section>
      <section className="panel content-panel">
        <h2>Recent quiz scores</h2>
        {chart.length > 0 ? <>
          <div className="chart" role="img" aria-label="Line chart of recent quiz scores. Individual scores are listed below.">
            <ResponsiveContainer width="100%" height={190}>
              <LineChart data={chart} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#343437" />
                <XAxis dataKey="attempt" tick={{ fill: '#b8b8bf', fontSize: 12 }} tickFormatter={value => '#' + value} />
                <YAxis domain={[0, 100]} tick={{ fill: '#b8b8bf', fontSize: 12 }} width={42} tickFormatter={value => value + '%'} />
                <Tooltip formatter={value => value + '%'} labelFormatter={value => 'Attempt ' + value}
                  contentStyle={{ background: '#222225', border: '1px solid #414146', borderRadius: 8 }} />
                <Line dataKey="score" name="Score" stroke="#ffce42" strokeWidth={2.5} dot={{ r: 4, fill: '#ffce42' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <ul className="record-list">
            {recentAttempts.map(attempt => <li key={attempt.id}><Link to={'/topics/' + attempt.topic.slug + '/quiz'}>{attempt.topic.title}</Link><span>{attempt.score}/{attempt.total} · {formatDate(attempt.createdAt)}</span></li>)}
          </ul>
        </> : <p className="muted">Your scores will appear after you submit a quiz.</p>}
      </section>
      <section className="panel content-panel">
        <h2>Topics to revisit</h2>
        {revisit.length ? <ul className="record-list">{revisit.map(attempt => <li key={attempt.id}>
          <Link to={'/topics/' + attempt.topic.slug}>{attempt.topic.title}</Link><span>Last score {attempt.score}/{attempt.total}</span>
        </li>)}</ul> : <p className="muted">Topics appear here when your latest score is below two thirds.</p>}
      </section>
      <section className="panel content-panel">
        <h2>Completed lessons</h2>
        {completed.length ? <ul className="record-list">{completed.map(({ topic, createdAt }) => <li key={topic.id}>
          <Link to={'/topics/' + topic.slug}>{topic.title}</Link><span>{formatDate(createdAt)}</span>
        </li>)}</ul> : <p className="muted">Use “Mark as read” at the end of a lesson to track it here.</p>}
      </section>
    </div>
    <section className="panel content-panel history-panel">
      <h2>Practice history</h2>
      {explanations.length + interviewResponses.length === 0 && <p className="muted">Your saved explanations and interview answers will appear here.</p>}
      {[...explanations.map(record => ({
        key: 'explain-' + record.id, name: 'Explain mode · ' + record.topic.title, text: record.responseText, date: record.createdAt,
      })), ...interviewResponses.map(record => ({
        key: 'interview-' + record.id, name: 'Interview · ' + record.question.prompt, text: record.answerText, date: record.createdAt,
      }))].sort((first, second) => second.date.localeCompare(first.date)).map(record => <details key={record.key}>
        <summary>{record.name}<span>{formatDate(record.date)}</span></summary><p className="written-response">{record.text}</p>
      </details>)}
    </section>
  </main>;
}
