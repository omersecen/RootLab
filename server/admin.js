import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireUser } from './auth.js';
import { db } from './db.js';

export const admin = Router();
// Require a valid session and admin role for all admin endpoints.
admin.use(requireUser, requireAdmin);

const id = z.number().int().positive();
const pathId = z.coerce.number().int().positive();
const line = z.string().trim().min(1).max(220);
const paragraph = z.string().trim().min(1).max(5000);
const lines = z.array(line).min(1).max(12);

const topicInput = z.object({
  fieldId: id,
  slug: z.string().trim().max(75).regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/, 'Use a lowercase slug such as rest-apis.'),
  title: line, summary: line, definition: paragraph, example: paragraph, keyTerms: lines,
  explainPrompt: paragraph, explainAnswer: paragraph, explainPoints: lines,
});

// Validate quiz options and the correct answer index.
const quizInput = z.object({
  topicId: id, prompt: line, options: z.array(line).min(2).max(6), correctOption: z.number().int().min(0),
}).refine(question => question.correctOption < question.options.length, 'Select a valid correct option.');

const interviewInput = z.object({
  topicId: id, title: z.string().trim().min(1).max(75).nullish(),
  prompt: z.string().trim().min(1).max(1200), scenario: z.string().trim().max(1200).nullish(),
  sampleAnswer: paragraph, keyPoints: lines, sourceUrl: z.url({ protocol: /^https$/ }).max(400).nullish(),
  company: z.string().trim().min(1).max(100).nullish(),
});

admin.get('/content', async (req, res) => {
  const topics = await db.topic.findMany({
    orderBy: [{ fieldId: 'asc' }, { id: 'asc' }],
    include: { field: true, questions: { orderBy: { id: 'asc' } }, interviewQuestions: { orderBy: { id: 'asc' } } },
  });
  res.json(topics);
});

// CRUD routes: POST creates, PUT updates, DELETE removes.
function addEditDelete(path, model, schema) {
  admin.post(path, async (req, res) => {
    const record = await model.create({ data: schema.parse(req.body) });
    res.status(201).json(record);
  });
  admin.put(path + '/:id', async (req, res) => {
    const record = await model.update({ where: { id: pathId.parse(req.params.id) }, data: schema.parse(req.body) });
    res.json(record);
  });
  admin.delete(path + '/:id', async (req, res) => {
    await model.delete({ where: { id: pathId.parse(req.params.id) } });
    res.status(204).end();
  });
}

addEditDelete('/topics', db.topic, topicInput);
addEditDelete('/quiz-questions', db.quizQuestion, quizInput);
addEditDelete('/interview-questions', db.interviewQuestion, interviewInput);
