import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api, errorMessage, type FieldSummary, type InterviewQuestion, type QuizQuestion, type Topic } from './api';
import { Empty, ErrorNote, Loading, PageTitle, useResource } from './ui';

type AdminQuiz = QuizQuestion & { topicId: number; correctOption: number };
type AdminTopic = Topic & { questions: AdminQuiz[]; interviewQuestions: InterviewQuestion[] };
type Kind = 'topics' | 'quiz-questions' | 'interview-questions';
type Editor =
  | { kind: 'topics'; record?: AdminTopic }
  | { kind: 'quiz-questions'; record?: AdminQuiz }
  | { kind: 'interview-questions'; record?: InterviewQuestion };

const singular = {
  topics: 'lesson',
  'quiz-questions': 'quiz question',
  'interview-questions': 'interview question',
};

const tabs: { kind: Kind; title: string }[] = [
  { kind: 'topics', title: 'Lessons' },
  { kind: 'quiz-questions', title: 'Quiz questions' },
  { kind: 'interview-questions', title: 'Interview questions' },
];

export function AdminPage() {
  const content = useResource<AdminTopic[]>('/admin/content');
  const fields = useResource<FieldSummary[]>('/fields');
  const [active, setActive] = useState<Kind>('topics');
  const [topicFilter, setTopicFilter] = useState('');
  const [editor, setEditor] = useState<Editor>();
  const [deleteError, setDeleteError] = useState('');
  const [removing, setRemoving] = useState(false);
  const [notice, setNotice] = useState('');

  async function remove(kind: Kind, id: number, title: string) {
    const detail = kind === 'topics' ? ' Its questions and associated learner records will also be removed.'
      : kind === 'interview-questions' ? ' Saved answers to this question will also be removed.' : '';
    if (!window.confirm('Remove “' + title + '”?' + detail)) return;
    setRemoving(true);
    setDeleteError('');
    setNotice('');
    try {
      await api('/admin/' + kind + '/' + id, 'DELETE');
      if (kind === 'topics' && topicFilter === String(id)) setTopicFilter('');
      setNotice('Removed ' + singular[kind] + '.');
      content.reload();
    } catch (error) {
      setDeleteError(errorMessage(error));
    } finally {
      setRemoving(false);
    }
  }

  const visible = content.data?.filter(topic => !topicFilter || active === 'topics' || String(topic.id) === topicFilter) ?? [];
  const rows = visible.flatMap(topic => {
    if (active === 'topics') return [{ id: topic.id, title: topic.title, subtitle: topic.field.name, edit: { kind: active, record: topic } as Editor }];
    if (active === 'quiz-questions') return topic.questions.map(question => ({
      id: question.id, title: question.prompt, subtitle: topic.title, edit: { kind: active, record: question } as Editor,
    }));
    return topic.interviewQuestions.map(question => ({
      id: question.id, title: question.title ?? question.prompt, subtitle: topic.title, edit: { kind: active, record: question } as Editor,
    }));
  });

  return <main className="wrap page">
    <PageTitle title="Admin panel" detail="Manage the lessons, quizzes, and interview questions in RootLab." />
    <ErrorNote message={deleteError || content.error || fields.error} />
    {notice && <p className="saved-note" role="status">{notice}</p>}
    {(!content.data || !fields.data) && !content.error && !fields.error && <Loading />}
    {content.data && fields.data && <>
      <div className="study-tabs" aria-label="Content sections">{tabs.map(tab => <button key={tab.kind} type="button"
        className={tab.kind === active ? 'active' : ''} aria-pressed={tab.kind === active}
        onClick={() => { setActive(tab.kind); setEditor(undefined); setNotice(''); }}>{tab.title}</button>)}</div>

      {editor ? <EditForm key={editor.kind + '-' + (editor.record?.id ?? 'new')} editor={editor} topics={content.data} fields={fields.data}
        preferredTopic={topicFilter} cancel={() => setEditor(undefined)} saved={() => {
          setEditor(undefined);
          setNotice('Saved ' + singular[editor.kind] + '.');
          content.reload();
        }} /> : <>
        <div className="admin-toolbar">
          {active !== 'topics' && <label className="form-label">Filter by lesson<select value={topicFilter} onChange={event => setTopicFilter(event.target.value)}>
            <option value="">All lessons</option>
            {content.data.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
          </select></label>}
          <button className="button primary" disabled={active !== 'topics' && !content.data.length}
            onClick={() => { setEditor({ kind: active }); setNotice(''); }}><Plus size={17} /> Add {singular[active]}</button>
        </div>
        {rows.length > 0 ? <ul className="panel admin-list">{rows.map(row => <li key={row.id}>
          <div><strong>{row.title}</strong><p className="muted">{row.subtitle}</p></div>
          <div className="admin-row-actions">
            <button className="button button-small" onClick={() => { setEditor(row.edit); setNotice(''); window.scrollTo(0, 0); }}><Pencil size={15} /> Edit</button>
            <button className="button button-small" disabled={removing} onClick={() => remove(active, row.id, row.title)}><Trash2 size={15} /> Remove</button>
          </div>
        </li>)}</ul> : <Empty title="No content in this selection" />}
      </>}
    </>}
  </main>;
}

function EditForm({ editor, topics, fields, preferredTopic, cancel, saved }: {
  editor: Editor;
  topics: AdminTopic[];
  fields: FieldSummary[];
  preferredTopic: string;
  cancel: () => void;
  saved: () => void;
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lesson = editor.kind === 'topics' ? editor.record : undefined;
  const quiz = editor.kind === 'quiz-questions' ? editor.record : undefined;
  const interview = editor.kind === 'interview-questions' ? editor.record : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? '').trim();
    const lines = (name: string) => value(name).split('\n').map(line => line.trim()).filter(Boolean);
    let data;
    if (editor.kind === 'topics') {
      data = {
        fieldId: Number(value('fieldId')), title: value('title'), slug: value('slug'), summary: value('summary'),
        definition: value('definition'), example: value('example'), keyTerms: lines('keyTerms'),
        explainPrompt: value('explainPrompt'), explainAnswer: value('explainAnswer'), explainPoints: lines('explainPoints'),
      };
    } else if (editor.kind === 'quiz-questions') {
      data = { topicId: Number(value('topicId')), prompt: value('prompt'), options: lines('options'), correctOption: Number(value('correctOption')) - 1 };
    } else {
      data = {
        topicId: Number(value('topicId')), title: value('title') || null, prompt: value('prompt'),
        scenario: value('scenario') || null, sampleAnswer: value('sampleAnswer'),
        keyPoints: lines('keyPoints'), sourceUrl: value('sourceUrl') || null,
        company: value('company') || null,
      };
    }
    setBusy(true);
    setError('');
    try {
      const id = editor.record?.id;
      // Use PUT for existing records and POST for new ones.
      await api('/admin/' + editor.kind + (id ? '/' + id : ''), id ? 'PUT' : 'POST', data);
      saved();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return <form className="panel content-panel admin-editor stack-form" onSubmit={submit}>
    <h2>{editor.record ? 'Edit' : 'Add'} {singular[editor.kind]}</h2>
    {editor.kind === 'topics' ? <>
      <label className="form-label">Field<select name="fieldId" defaultValue={lesson?.fieldId ?? fields[0]?.id} required>
        {fields.map(field => <option key={field.id} value={field.id}>{field.name}</option>)}
      </select></label>
      <div className="two-column-grid">
        <label className="form-label">Title<input name="title" maxLength={220} defaultValue={lesson?.title} required /></label>
        <label className="form-label">URL slug<input name="slug" maxLength={75} defaultValue={lesson?.slug} placeholder="e.g. rest-apis" required /></label>
      </div>
      <label className="form-label">Short summary<input name="summary" maxLength={220} defaultValue={lesson?.summary} required /></label>
      <label className="form-label">Definition<textarea name="definition" rows={3} defaultValue={lesson?.definition} required /></label>
      <label className="form-label">Example<textarea name="example" rows={3} defaultValue={lesson?.example} required /></label>
      <label className="form-label">Key terms (one per line)<textarea name="keyTerms" rows={3} defaultValue={lesson?.keyTerms.join('\n')} required /></label>
      <label className="form-label">Explain Mode prompt<textarea name="explainPrompt" rows={2} defaultValue={lesson?.explainPrompt} required /></label>
      <label className="form-label">Explain Mode sample answer<textarea name="explainAnswer" rows={3} defaultValue={lesson?.explainAnswer} required /></label>
      <label className="form-label">Self-review points (one per line)<textarea name="explainPoints" rows={3} defaultValue={lesson?.explainPoints.join('\n')} required /></label>
    </> : <>
      <label className="form-label">Lesson<select name="topicId" defaultValue={quiz?.topicId ?? interview?.topicId ?? (preferredTopic || topics[0]?.id)} required>
        {topics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
      </select></label>
      {editor.kind === 'quiz-questions' ? <>
        <label className="form-label">Question<input name="prompt" maxLength={220} defaultValue={quiz?.prompt} required /></label>
        <label className="form-label">Answer options (one per line)<textarea name="options" rows={4} defaultValue={quiz?.options.join('\n')} required /></label>
        <label className="form-label">Correct option number<input name="correctOption" type="number" min={1} max={6} defaultValue={(quiz?.correctOption ?? 0) + 1} required /></label>
      </> : <>
        <label className="form-label">Case title (optional)<input name="title" maxLength={75} defaultValue={interview?.title ?? ''} /></label>
        <label className="form-label">Interview scenario (optional)<textarea name="scenario" rows={3} maxLength={1200} defaultValue={interview?.scenario ?? ''} /></label>
        <label className="form-label">Interview question<textarea name="prompt" maxLength={1200} rows={3} defaultValue={interview?.prompt} required /></label>
        <label className="form-label">Sample answer<textarea name="sampleAnswer" rows={4} defaultValue={interview?.sampleAnswer} required /></label>
        <label className="form-label">Key points (one per line)<textarea name="keyPoints" rows={3} defaultValue={interview?.keyPoints.join('\n')} required /></label>
        <label className="form-label">Reference URL (optional)<input name="sourceUrl" type="url" maxLength={400} defaultValue={interview?.sourceUrl ?? ''} /></label>
        <label className="form-label">Company (optional)<input name="company" maxLength={100} defaultValue={interview?.company ?? ''} /></label>
      </>}
    </>}
    <ErrorNote message={error} />
    <div className="actions"><button type="submit" className="button primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      <button type="button" className="button" disabled={busy} onClick={cancel}>Cancel</button></div>
  </form>;
}
