import { parseRssFeed } from 'feedsmith'

export async function fetchFeedPosts(feedUrl: string): Promise<string> {
  const endpoint = `http://localhost:8080/pull-rss?url=${encodeURIComponent(feedUrl)}`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(
      `Backend RSS pull failed: ${response.status} ${response.statusText}`,
    );
  }
  console.log(response);
  const xml = await response.text();
  const feed = parseRssFeed(xml);
  
  console.log(feed);

  return response.text();
}