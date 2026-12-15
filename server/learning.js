import { Router } from 'express';
import { z } from 'zod';
import { db } from './db.js';
import { requireUser } from './auth.js';

export const learning = Router();
const id = z.number().int().positive();
const pathId = z.coerce.number().int().positive();
const writtenAnswer = z.string().trim().min(1, 'Write an answer first.').max(5000);
const recentFirst = [{ createdAt: 'desc' }, { id: 'desc' }];
const topicCard = { id: true, slug: true, title: true, summary: true, field: true };

learning.get('/fields', async (req, res) => {
  const fields = await db.field.findMany({ orderBy: { id: 'asc' }, include: { _count: { select: { topics: true } } } });
  res.json(fields);
});

learning.get('/fields/:slug', async (req, res) => {
  const field = await db.field.findUnique({
    where: { slug: req.params.slug },
    include: { topics: { orderBy: { id: 'asc' }, select: topicCard } },
  });
  if (!field) return res.status(404).json({ error: 'Field not found.' });
  res.json(field);
});

// Fetch a lesson and its quiz options without the correct answers.
learning.get('/topics/:id', async (req, res) => {
  const identifier = req.params.id;
  const where = /^\d{1,9}$/.test(identifier) ? { id: Number(identifier) } : { slug: identifier };
  const topic = await db.topic.findUnique({
    where,
    include: {
      field: true,
      questions: { orderBy: { id: 'asc' }, select: { id: true, prompt: true, options: true } },
    },
  });
  if (!topic) return res.status(404).json({ error: 'Lesson not found.' });
  res.json(topic);
});

// Filter interview questions by the selected field or topic.
learning.get('/interview-questions', async (req, res) => {
  const { field, topicId } = z.object({ field: z.string().optional(), topicId: pathId.optional() }).parse(req.query);
  const questions = await db.interviewQuestion.findMany({
    where: { topicId, topic: field ? { field: { slug: field } } : undefined },
    include: { topic: { select: topicCard } },
    orderBy: [{ topicId: 'asc' }, { id: 'asc' }],
  });
  res.json(questions);
});

learning.post('/quiz-attempts', requireUser, async (req, res) => {
  const { topicId, answers } = z.object({
    topicId: id,
    answers: z.array(z.object({ questionId: id, option: z.number().int().min(0) })).max(100),
  }).parse(req.body);
  const questions = await db.quizQuestion.findMany({ where: { topicId }, orderBy: { id: 'asc' } });
  const selected = new Map(answers.map(answer => [answer.questionId, answer.option]));

  const valid = questions.length > 0 && questions.length === answers.length && questions.every(question => {
    const option = selected.get(question.id);
    return option !== undefined && option < question.options.length;
  });
  if (!valid) return res.status(400).json({ error: 'Answer each question once. If the quiz changed, reload it.' });

  // Check answers on the server and save the quiz score.
  const feedback = questions.map(question => ({
    questionId: question.id,
    correctOption: question.correctOption,
    correct: selected.get(question.id) === question.correctOption,
  }));
  const score = feedback.filter(answer => answer.correct).length;
  const attempt = await db.quizAttempt.create({
    data: { userId: req.user.id, topicId, score, total: questions.length },
  });
  res.status(201).json({ ...attempt, feedback });
});

learning.post('/explanations', requireUser, async (req, res) => {
  const { topicId, responseText } = z.object({ topicId: id, responseText: writtenAnswer }).parse(req.body);
  const response = await db.explainResponse.create({ data: { userId: req.user.id, topicId, responseText } });
  res.status(201).json(response);
});

learning.post('/interview-responses', requireUser, async (req, res) => {
  const { questionId, answerText } = z.object({ questionId: id, answerText: writtenAnswer }).parse(req.body);
  const question = await db.interviewQuestion.findUniqueOrThrow({
    where: { id: questionId }, select: { prompt: true },
  });
  const response = await db.interviewResponse.create({
    data: { userId: req.user.id, questionId, questionPrompt: question.prompt, answerText },
  });
  res.status(201).json(response);
});

learning.use('/me', requireUser);

learning.get('/me/topics/:id', async (req, res) => {
  const topicId = pathId.parse(req.params.id);
  const userId = req.user.id;
  const [bookmark, completion] = await Promise.all([
    db.bookmark.findUnique({ where: { userId_topicId: { userId, topicId } } }),
    db.lessonCompletion.findUnique({ where: { userId_topicId: { userId, topicId } } }),
  ]);
  res.json({ bookmarked: !!bookmark, completed: !!completion });
});

learning.put('/me/completions/:id', async (req, res) => {
  const topicId = pathId.parse(req.params.id);
  const userId = req.user.id;
  await db.lessonCompletion.upsert({
    where: { userId_topicId: { userId, topicId } },
    create: { userId, topicId },
    update: {},
  });
  res.status(204).end();
});

learning.get('/me/bookmarks', async (req, res) => {
  const bookmarks = await db.bookmark.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: { topic: { select: topicCard } },
  });
  res.json(bookmarks.map(bookmark => bookmark.topic));
});

learning.put('/me/bookmarks/:id', async (req, res) => {
  const topicId = pathId.parse(req.params.id);
  const userId = req.user.id;
  await db.bookmark.upsert({
    where: { userId_topicId: { userId, topicId } },
    create: { userId, topicId },
    update: {},
  });
  res.status(204).end();
});

learning.delete('/me/bookmarks/:id', async (req, res) => {
  const topicId = pathId.parse(req.params.id);
  await db.bookmark.deleteMany({ where: { userId: req.user.id, topicId } });
  res.status(204).end();
});

// Load the signed-in user's records for the dashboard.
learning.get('/me/progress', async (req, res) => {
  const userId = req.user.id;
  const [fields, completed, attempts, explanations, interviewResponses, bookmarks] = await Promise.all([
    db.field.findMany({ orderBy: { id: 'asc' }, include: { _count: { select: { topics: true } } } }),
    db.lessonCompletion.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, include: { topic: { select: topicCard } } }),
    db.quizAttempt.findMany({ where: { userId }, orderBy: recentFirst, include: { topic: { select: topicCard } } }),
    db.explainResponse.findMany({ where: { userId }, orderBy: recentFirst, include: { topic: { select: topicCard } } }),
    db.interviewResponse.findMany({
      where: { userId }, orderBy: recentFirst,
      include: { question: { select: { prompt: true, topic: { select: topicCard } } } },
    }),
    db.bookmark.count({ where: { userId } }),
  ]);

  const latestByTopic = new Map();
  for (const attempt of attempts) {
    if (!latestByTopic.has(attempt.topicId)) latestByTopic.set(attempt.topicId, attempt);
  }
  // Recommend topics with a latest score below two thirds.
  const revisit = [...latestByTopic.values()].filter(attempt => attempt.score * 3 < attempt.total * 2);
  res.json({
    fields: fields.map(field => ({
      ...field,
      completed: completed.filter(lesson => lesson.topic.field.id === field.id).length,
    })),
    completed,
    recentAttempts: attempts.slice(0, 10),
    quizCount: attempts.length,
    explanations,
    interviewResponses,
    bookmarks,
    revisit,
  });
});
