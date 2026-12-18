
//import fetch from 'node-fetch';
import { type RssAuthor, getDatabase } from './databaseHandler';

export async function fetchFeed(feedUrl: string): Promise<any> {
  return new Promise((resolve, reject) => {
    fetch ("http://localhost:8000/rss-feed?url=" + encodeURIComponent(feedUrl))
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response;
      })
  });
}

export async function storeFeed(feedUrl: string) {
    const response = await fetchFeed(feedUrl);
    const xml = await response.text();
    console.log(xml);
    
    const rssAuthor: RssAuthor = {
      id: -1,
      title: response.title || null,
      description: response.description || null,
      language: response.language || null,
      lastBuildDate: response.lastBuildDate || null,
      imageurl: response.imageurl || null,
      feedurl: response.feedurl || null,
      type: "rss",
    };
    const db = await getDatabase();

  await db.runAsync(//or ignore checks if feedurl already exists in db
    `INSERT OR IGNORE INTO rssAuthor (title, description, language, lastBuildDate, imageurl, feedurl) VALUES (?, ?, ?, ?, ?, ?)`,
    [rssAuthor.title, rssAuthor.description, rssAuthor.language, rssAuthor.lastBuildDate, rssAuthor.imageurl, rssAuthor.feedurl]
  );

  // Get the ID of the inserted or existing feed author
  const result = await db.getFirstAsync<{ id: number }>(
    `SELECT id FROM rssauthor WHERE feedurl = ?`,
    [feedUrl]
  );
  const feedId = result?.id;
/*
  if (feedId) {
    // Insert feed items into the database
    for (const article of articles) {
      await db.runAsync(
        `INSERT OR IGNORE INTO rssitem (title, description, imageurl, guid, pubDate, feedid) VALUES (?, ?, ?, ?, ?, ?)`,
        [article.title, article.description, article.image?.url || null, article.guid, article.pubDate, feedId]
      );
    }
    const firstRow :any = await db.getFirstAsync('SELECT * FROM test');
    console.log(firstRow.id, firstRow.title, firstRow.description);
  }*/

  return { feedId };
}