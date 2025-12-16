import { pgTable, text, timestamp, boolean } from 'drizzle-orm/pg-core';

export const invitation = pgTable('invitation', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  token: text('token').notNull().unique(),
  used: boolean('used').default(false).notNull(),
  usedAt: timestamp('used_at'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
