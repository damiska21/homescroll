import { storeFeed, type StoreFeedResult } from '../db/handler';

export async function fetchFeedPosts(feedUrl: string): Promise<string> {
  const endpoint = `http://localhost:8080/pull-rss?url=${encodeURIComponent(feedUrl)}`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(
      `Backend RSS pull failed: ${response.status} ${response.statusText}`,
    );
  }

  return response.text();
}

export async function fetchAndStoreFeed(
  feedUrl: string,
): Promise<StoreFeedResult> {
  const feedContent = await fetchFeedPosts(feedUrl);
  return storeFeed(feedUrl, feedContent);
}
