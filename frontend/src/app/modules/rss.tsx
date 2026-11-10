import { parseFeed } from "feedsmith";
import { Platform } from "react-native";

export type FeedPost = {
  id: string;
  type: "rss";
  title: string;
  desc: string;
  link?: string;
};

const WEB_RSS_PROXY_URL = process.env.EXPO_PUBLIC_RSS_PROXY_URL?.trim();

function buildCustomProxyUrl(feedUrl: string): string | null {
  if (!WEB_RSS_PROXY_URL) {
    return null;
  }

  if (WEB_RSS_PROXY_URL.includes("{url}")) {
    return WEB_RSS_PROXY_URL.replace("{url}", encodeURIComponent(feedUrl));
  }

  const separator = WEB_RSS_PROXY_URL.includes("?") ? "&" : "?";
  return `${WEB_RSS_PROXY_URL}${separator}url=${encodeURIComponent(feedUrl)}`;
}

async function fetchFeedContentFromCustomProxy(
  feedUrl: string,
): Promise<string> {
  const proxyUrl = buildCustomProxyUrl(feedUrl);

  if (!proxyUrl) {
    throw new Error(
      "No custom RSS proxy configured. Set EXPO_PUBLIC_RSS_PROXY_URL for web XML fetching.",
    );
  }

  const response = await fetch(proxyUrl);
  if (!response.ok) {
    throw new Error(
      `Custom proxy failed: ${response.status} ${response.statusText}`,
    );
  }

  return response.text();
}

async function fetchFeedContent(feedUrl: string): Promise<string> {
  const response = await fetch(feedUrl);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch feed: ${response.status} ${response.statusText}`,
    );
  }

  return response.text();
}

async function fetchFromRss2Json(feedUrl: string): Promise<FeedPost[]> {
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}&count=2`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(
      `rss2json failed: ${response.status} ${response.statusText}`,
    );
  }

  const payload = (await response.json()) as {
    status?: string;
    items?: Array<{
      guid?: string;
      link?: string;
      title?: string;
      description?: string;
      content?: string;
    }>;
    message?: string;
  };

  if (payload.status !== "ok") {
    throw new Error(
      `rss2json returned non-ok status: ${payload.message ?? "unknown"}`,
    );
  }

  return (payload.items ?? []).map((item, index) => ({
    id: item.guid ?? item.link ?? `${feedUrl}-${index}`,
    type: "rss",
    title: item.title ?? "Untitled",
    desc: item.description ?? item.content ?? "",
    link: item.link,
  }));
}

function toText(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value === "object" && "value" in value) {
    const textValue = (value as { value?: unknown }).value;
    if (typeof textValue === "string") {
      return textValue;
    }
  }

  return "";
}

function toFeedPost(
  item: Record<string, unknown>,
  index: number,
  feedUrl: string,
): FeedPost {
  const guidValue = item.guid;
  const guid =
    guidValue && typeof guidValue === "object" && "value" in guidValue
      ? (guidValue as { value?: unknown }).value
      : undefined;

  const link =
    typeof item.link === "string"
      ? item.link
      : typeof item.url === "string"
        ? item.url
        : undefined;

  const title = toText(item.title);
  const description =
    toText(item.description) ||
    toText(item.content) ||
    toText(item.content_text);

  return {
    id: typeof guid === "string" ? guid : (link ?? `${feedUrl}-${index}`),
    type: "rss",
    title: title || "Untitled",
    desc: description,
    link,
  };
}

export async function fetchFeedPosts(feedUrl: string): Promise<FeedPost[]> {
  if (Platform.OS === "web") {
    try {
      return await fetchFromRss2Json(feedUrl);
    } catch (rss2JsonError) {
      try {
        const feedContent = await fetchFeedContentFromCustomProxy(feedUrl);
        const parsed = parseFeed(feedContent, { maxItems: 2 });

        if (parsed.format === "atom") {
          const entries = parsed.feed.entries ?? [];
          return entries.map((entry, index) =>
            toFeedPost(
              entry as unknown as Record<string, unknown>,
              index,
              feedUrl,
            ),
          );
        }

        const items = parsed.feed.items ?? [];
        return items.map((item, index) =>
          toFeedPost(
            item as unknown as Record<string, unknown>,
            index,
            feedUrl,
          ),
        );
      } catch (proxyError) {
        const rss2JsonMessage =
          rss2JsonError instanceof Error
            ? rss2JsonError.message
            : String(rss2JsonError);
        const proxyMessage =
          proxyError instanceof Error ? proxyError.message : String(proxyError);

        throw new Error(
          `Web feed fetch failed. rss2json: ${rss2JsonMessage}; custom proxy: ${proxyMessage}`,
        );
      }
    }
  }

  let feedContent: string;

  try {
    feedContent = await fetchFeedContent(feedUrl);
  } catch (error) {
    throw error;
  }

  const parsed = parseFeed(feedContent, { maxItems: 2 });

  if (parsed.format === "atom") {
    const entries = parsed.feed.entries ?? [];
    return entries.map((entry, index) =>
      toFeedPost(entry as unknown as Record<string, unknown>, index, feedUrl),
    );
  }

  const items = parsed.feed.items ?? [];
  return items.map((item, index) =>
    toFeedPost(item as unknown as Record<string, unknown>, index, feedUrl),
  );
}
