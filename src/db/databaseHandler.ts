import * as SQLite from "expo-sqlite";

export type RssAuthor = {
  id: number;
  title: string | null;
  description: string | null;
  language: string | null;
  lastBuildDate: string | null;
  imageurl: string | null;
  feedurl: string | null;
  type: string;
};

export type RssItem = {
  id: number;
  title: string | null;
  description: string | null;
  content: string | null;
  link: string | null;
  pubDate: string | null;
  feedid: number;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function initializeDatabase(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS rssauthor (id INTEGER PRIMARY KEY NOT NULL, title TEXT, description TEXT, language TEXT, lastBuildDate TEXT, imageurl TEXT, feedurl TEXT UNIQUE, type TEXT);
CREATE TABLE IF NOT EXISTS rssitem (id INTEGER PRIMARY KEY NOT NULL, title TEXT, description TEXT, content TEXT, link TEXT, pubDate TEXT, feedid INTEGER NOT NULL);
`);
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync("database").then(async (db) => {
      await initializeDatabase(db);
      return db;
    });
  }

  return databasePromise;
}

export function dropDatabase(): Promise<void> {
  return getDatabase().then(async (db) => {
    await db.execAsync(`
DROP TABLE IF EXISTS rssauthor;
DROP TABLE IF EXISTS rssitem;
`);
  });
}

export function getFeed(id: string) {
  return getDatabase().then(async (db) => {
    const sql = db.sql;
    const result = await sql<RssItem>`SELECT * FROM rssitem WHERE id = ${id}`;
    return result;
  });
}

export async function saveFullArticle(
  id: number,
  content: string,
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("UPDATE rssitem SET content = ? WHERE id = ?", [
    content,
    id,
  ]);
}

export function getFeeds() {
  return getDatabase().then(async (db) => {
    const result = await db.getAllAsync<RssItem>(
      "SELECT * FROM rssitem ORDER BY substr(pubDate, 7, 4) DESC, substr(pubDate, 4, 2) DESC, substr(pubDate, 1, 2) DESC",
    );
    return result;
  });
}

export function getAuthors() {
  return getDatabase().then(async (db) => {
    const result = await db.getAllAsync<RssAuthor>("SELECT * FROM rssauthor");
    return result;
  });
}
