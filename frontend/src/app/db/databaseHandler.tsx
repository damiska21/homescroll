import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('database');

db.execSync(`
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS rssauthor (id INTEGER PRIMARY KEY NOT NULL, title TEXT, link TEXT, description TEXT, language TEXT, copyright TEXT, lastBuildDate TEXT, imageurl TEXT);
CREATE TABLE IF NOT EXISTS rssitem (id INTEGER PRIMARY KEY NOT NULL, title TEXT, link TEXT, description TEXT, language TEXT, copyright TEXT, lastBuildDate TEXT, imageurl TEXT);
`);
