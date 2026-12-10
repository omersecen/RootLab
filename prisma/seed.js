import bcrypt from 'bcryptjs';
import { db } from '../server/db.js';
import { curriculum } from './content.js';

try {
  // Populate a fresh catalogue without overwriting edits in Admin.
  if (await db.field.count() === 0) {
    await db.$transaction(async transaction => {
      for (const { topics, ...fieldData } of curriculum) {
        const field = await transaction.field.create({ data: fieldData });
        for (const { questions, interviewQuestions, ...lesson } of topics) {
          await transaction.topic.create({
            data: {
              ...lesson,
              fieldId: field.id,
              questions: { create: questions },
              interviewQuestions: { create: interviewQuestions },
            },
          });
        }
      }
    });
    console.log('Catalogue created: 4 fields, 16 lessons, 48 quiz questions, 32 interview questions.');
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      throw new Error('ADMIN_PASSWORD must be between 8 characters and 72 bytes.');
    }
    const existing = await db.user.findUnique({ where: { email } });
    if (existing && existing.role !== 'ADMIN') {
      throw new Error('ADMIN_EMAIL belongs to an existing student. Choose another email.');
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await db.user.upsert({
      where: { email },
      create: { name: 'RootLab Admin', email, passwordHash, role: 'ADMIN' },
      update: { passwordHash },
    });
    console.log('Admin account ready.');
  }
} finally {
  await db.$disconnect();
}
