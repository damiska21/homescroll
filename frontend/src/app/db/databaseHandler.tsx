import * as SQLite from 'expo-sqlite';

export type RssAuthor = {
  id: number;
  title: string | null;
  link: string | null;
  description: string | null;
  language: string | null;
  copyright: string | null;
  lastBuildDate: string | null;
  imageurl: string | null;
  feedurl: string | null;
};

export type RssItem = {
  id: number;
  title: string | null;
  link: string | null;
  description: string | null;
  language: string | null;
  copyright: string | null;
  lastBuildDate: string | null;
  imageurl: string | null;
  guid: string | null;
  pubDate: string | null;
  feedurl: string | null;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function ensureColumn(
  db: SQLite.SQLiteDatabase,
  table: 'rssauthor' | 'rssitem',
  column: string,
  definition: string,
) {
  const columns = await db.getAllAsync<{ name: string }>(
    `PRAGMA table_info(${table})`,
  );

  if (!columns.some((existing) => existing.name === column)) {
    await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function initializeDatabase(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS rssauthor (id INTEGER PRIMARY KEY NOT NULL, title TEXT, link TEXT, description TEXT, language TEXT, copyright TEXT, lastBuildDate TEXT, imageurl TEXT, feedurl TEXT);
CREATE TABLE IF NOT EXISTS rssitem (id INTEGER PRIMARY KEY NOT NULL, title TEXT, link TEXT, description TEXT, language TEXT, copyright TEXT, lastBuildDate TEXT, imageurl TEXT, guid TEXT, pubDate TEXT, feedurl TEXT);
`);

  await ensureColumn(db, 'rssauthor', 'feedurl', 'TEXT');
  await ensureColumn(db, 'rssitem', 'guid', 'TEXT');
  await ensureColumn(db, 'rssitem', 'pubDate', 'TEXT');
  await ensureColumn(db, 'rssitem', 'feedurl', 'TEXT');

  await db.execAsync(`
CREATE UNIQUE INDEX IF NOT EXISTS rssauthor_feedurl_idx ON rssauthor(feedurl);
CREATE UNIQUE INDEX IF NOT EXISTS rssitem_feed_guid_idx ON rssitem(feedurl, guid);
`);
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('database').then(
      async (db) => {
        await initializeDatabase(db);
        return db;
      },
    );
  }

  return databasePromise;
}
