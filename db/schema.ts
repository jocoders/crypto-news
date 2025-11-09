import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  jsonb,
  pgEnum,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

export const kindEnum = pgEnum('kind', [
  'news',
  'media',
  'blog',
  'twitter',
  'reddit',
]);

export const news = pgTable(
  'news_posts',
  {
    id: serial('id').primaryKey(),

    // CryptoPanic identity
    cp_id: integer('cp_id').notNull(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    description: text('description'),

    // Timestamps
    published_at: timestamp('published_at', { withTimezone: true }).notNull(),
    created_at: timestamp('created_at', { withTimezone: true }).notNull(),

    kind: kindEnum('kind').notNull(),

    // URLs and media
    original_url: text('original_url'),
    url: text('url'),
    image: text('image'),
    author: text('author'),

    // Panic scores
    panic_score: integer('panic_score'),
    panic_score_1h: integer('panic_score_1h'),
    votes: jsonb('votes'),

    // Source object flattened
    source_title: text('source_title'),
    source_region: text('source_region'),
    source_domain: text('source_domain'),
    source_type: text('source_type'),

    // Instruments & Content
    instruments: jsonb('instruments'),
    content_original: text('content_original'),
    content_clean: text('content_clean'),

    // Local technical fields
    ingested_at: timestamp('ingested_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updated_at: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => ({
    cp_id_uq: uniqueIndex('news_posts_cp_id_uq').on(t.cp_id),
    published_idx: index('news_posts_published_idx').on(t.published_at),
    domain_idx: index('news_posts_domain_idx').on(t.source_domain),
  }),
);
