import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const appMeta = sqliteTable('appMeta', {
  key: text('key').notNull(),
  value: text('value').notNull(),
});