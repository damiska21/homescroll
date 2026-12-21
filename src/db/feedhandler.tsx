//import fetch from 'node-fetch';
import { Platform } from "expo";
import { parseFeed } from "feedsmith";
import relt from "reltjs";
import { type RssAuthor, getDatabase } from "./databaseHandler";

export async function fetchFeed(feedUrl: string): Promise<Response> {
  console.log(encodeURIComponent(feedUrl));
  const fetchlink =
    Platform.OS === "web"
      ? "http://localhost:8000/rss-feed?url=" + encodeURIComponent(feedUrl)
      : feedUrl;
  const response = await fetch(fetchlink);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response;
}

export async function storeFeed(feedUrl: string) {
  const response = await fetchFeed(feedUrl);
  const xml = await response.text();
  const { format, feed } = parseFeed(xml);
  const rssAuthor: RssAuthor = {
    id: -1,
    title: feed.title || null,
    description: feed.description || null,
    language: feed.language || null,
    lastBuildDate: feed.lastBuildDate || null,
    imageurl: feed.image.url || null,
    feedurl: feed.link || null,
    type: format,
  };
  console.log(rssAuthor);
  const db = await getDatabase();

  await db.runAsync(
    //or ignore checks if feedurl already exists in db
    `INSERT OR IGNORE INTO rssauthor (title, description, language, lastBuildDate, imageurl, feedurl) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      rssAuthor.title,
      rssAuthor.description,
      rssAuthor.language,
      rssAuthor.lastBuildDate,
      rssAuthor.imageurl,
      rssAuthor.feedurl,
    ],
  );

  const sql = db.sql;
  const result =
    await sql<RssAuthor>`SELECT * FROM rssauthor WHERE feedurl = ${rssAuthor.feedurl}`;
  console.log("pulled author id: " + result[0].id);
  const feedId = result[0].id;

  console.log(feed.items[0]);

  if (feedId) {
    // Insert feed items into the database
    feed.items.forEach((article) => {
      db.runAsync(
        `INSERT OR IGNORE INTO rssitem (title, description, content, link, pubDate, feedid) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          article.title,
          article.description,
          article.content.encoded,
          article.link,
          dateTimeAlign(article.pubDate),
          feedId,
        ],
      );
    });
  }

  return { feedId };
}

function dateTimeAlign(datetime: string) {
  const options = {
    date: datetime,
    timeZone: "Europe/Prague", //dočasně, pak bych asi udělal nějakej setter
  };
  const reltDate1 = relt(options);
  return reltDate1.format("DD-MM-YYYY");
}
