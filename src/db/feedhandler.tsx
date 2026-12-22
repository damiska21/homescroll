//import fetch from 'node-fetch';
import { fetchRemoteUrl } from "@/modules/network";
import { parseFeed } from "feedsmith";
import { type RssAuthor, getDatabase } from "./databaseHandler";

export async function storeFeed(feedUrl: string) {
  const response = await fetchRemoteUrl(
    feedUrl,
    "application/rss+xml, application/xml, text/xml, */*",
  );
  const xml = await response.text();
  const parsedFeed = parseFeed(xml);
  if (parsedFeed.format !== "rss") {
    throw new Error(`Unsupported feed format: ${parsedFeed.format}`);
  }
  const { format, feed } = parsedFeed;
  const rssAuthor: RssAuthor = {
    id: -1,
    title: feed.title || null,
    description: feed.description || null,
    language: feed.language || null,
    lastBuildDate: feed.lastBuildDate || null,
    imageurl: feed.image?.url || null,
    feedurl: feed.link || null,
    type: format,
  };
  const db = await getDatabase();

  await db.runAsync(
    `INSERT OR IGNORE INTO rssauthor (title, description, language, lastBuildDate, imageurl, feedurl, type) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      rssAuthor.title,
      rssAuthor.description,
      rssAuthor.language,
      rssAuthor.lastBuildDate,
      rssAuthor.imageurl,
      rssAuthor.feedurl,
      rssAuthor.type,
    ],
  );

  const sql = db.sql;
  const result =
    await sql<RssAuthor>`SELECT * FROM rssauthor WHERE feedurl = ${rssAuthor.feedurl}`;
  const author = result[0];
  if (!author) {
    throw new Error("Could not find the saved feed in the database.");
  }
  const feedId = author.id;

  if (feedId) {
    await Promise.all(
      (feed.items ?? []).map((article) =>
        db.runAsync(
          `INSERT OR IGNORE INTO rssitem (title, description, content, link, pubDate, feedid) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            article.title || null,
            article.description || null,
            article.content?.encoded || null,
            article.link || null,
            dateTimeAlign(article.pubDate),
            feedId,
          ],
        ),
      ),
    );
  }

  return { feedId };
}

function dateTimeAlign(datetime: string | undefined): string | null {
  if (!datetime) {
    return null;
  }

  const date = new Date(datetime);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Prague",
  }).formatToParts(date);
  const day = parts.find((part) => part.type === "day")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const year = parts.find((part) => part.type === "year")?.value;

  return day && month && year ? `${day}-${month}-${year}` : null;
}
