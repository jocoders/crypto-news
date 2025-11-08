import { pgTable, serial, text, timestamp, pgEnum } from 'drizzle-orm/pg-core';

export const kindEnum = pgEnum('kind', ['all', 'media', 'news']);

export const news = pgTable('news', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  kind: kindEnum('kind').default('all').notNull(),
});
