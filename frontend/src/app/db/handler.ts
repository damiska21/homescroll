import { parseFeed } from 'feedsmith';
import { getDatabase } from './databaseHandler';

type ParsedFeed = ReturnType<typeof parseFeed>;

type NormalizedItem = {
  title: string | null;
  link: string | null;
  description: string | null;
  language: string | null;
  copyright: string | null;
  lastBuildDate: string | null;
  imageurl: string | null;
  pubDate: string | null;
  guid: string;
};

type NormalizedFeed = {
  title: string;
  link: string | null;
  description: string | null;
  language: string | null;
  copyright: string | null;
  lastBuildDate: string | null;
  imageurl: string | null;
  items: NormalizedItem[];
};

export type StoreFeedResult = {
  format: ParsedFeed['format'];
  feedTitle: string;
  inserted: number;
  skipped: number;
  total: number;
};

type ItemDraft = Omit<NormalizedItem, 'guid'>;

function text(value: string | null | undefined): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function firstText(
  ...values: (string | null | undefined)[]
): string | null {
  for (const value of values) {
    const result = text(value);
    if (result) {
      return result;
    }
  }

  return null;
}

function dateText(value: Date | string | null | undefined): string | null {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return text(value);
}

function firstDate(
  ...values: (Date | string | null | undefined)[]
): string | null {
  for (const value of values) {
    const result = dateText(value);
    if (result) {
      return result;
    }
  }

  return null;
}

function firstLink(
  links: { href?: string; rel?: string }[] | undefined,
  rel = 'alternate',
): string | null {
  if (!links?.length) {
    return null;
  }

  const preferred = links.find((link) => (link.rel ?? 'alternate') === rel);
  return firstText(preferred?.href, links[0]?.href);
}

function dragItemImage(item: {
  media?: {
    thumbnails?: { url?: string }[];
    contents?: { url?: string; type?: string; medium?: string }[];
  };
  itunes?: { image?: string };
  enclosures?: { url?: string; type?: string }[];
}): string | null {
  const imageContent = item.media?.contents?.find(
    (content) =>
      content.medium === 'image' || content.type?.startsWith('image/'),
  );

  return firstText(
    item.media?.thumbnails?.[0]?.url,
    imageContent?.url,
    item.itunes?.image,
    item.enclosures?.find((enclosure) => enclosure.type?.startsWith('image/'))
      ?.url,
  );
}

function withGuid(
  draft: ItemDraft,
  explicitGuid: string | null,
  index: number,
  feedUrl: string,
): NormalizedItem {
  const titleAndDate =
    [draft.title, draft.pubDate].filter(Boolean).join('|') || null;
  const guid =
    firstText(explicitGuid, draft.link, titleAndDate, draft.description) ??
    `${feedUrl}#${index}`;

  return { ...draft, guid };
}

function normalizeRss(parsed: Extract<ParsedFeed, { format: 'rss' }>, feedUrl: string): NormalizedFeed {
  const feed = parsed.feed;
  const language = firstText(
    feed.language,
    feed.dc?.language,
    feed.dc?.languages?.[0],
  );
  const copyright = firstText(
    feed.copyright,
    feed.dc?.rights,
    feed.media?.copyright?.value,
  );

  return {
    title: firstText(feed.title, feedUrl) ?? feedUrl,
    link: firstText(feed.link),
    description: firstText(
      feed.description,
      feed.dc?.description,
      feed.dc?.descriptions?.[0],
    ),
    language,
    copyright,
    lastBuildDate: firstDate(
      feed.lastBuildDate,
      feed.pubDate,
      feed.dc?.date,
      feed.dc?.dates?.[0],
      feed.dcterms?.modified,
    ),
    imageurl: firstText(
      feed.image?.url,
      feed.itunes?.image,
      feed.media?.thumbnails?.[0]?.url,
    ),
    items: (feed.items ?? []).map((item, index) => {
      const pubDate = firstDate(
        item.pubDate,
        item.dc?.date,
        item.dc?.dates?.[0],
        item.dcterms?.modified,
      );

      return withGuid(
        {
          title: firstText(item.title, item.dc?.title, item.dc?.titles?.[0]),
          link: firstText(item.link, firstLink(item.atom?.links)),
          description: firstText(
            item.description,
            item.content?.encoded,
            item.dc?.description,
            item.dc?.descriptions?.[0],
            item.atom?.summary,
            item.atom?.content,
          ),
          language:
            firstText(item.dc?.language, item.dc?.languages?.[0]) ?? language,
          copyright:
            firstText(item.dc?.rights, item.media?.copyright?.value) ??
            copyright,
          lastBuildDate: firstDate(
            pubDate,
            item.dcterms?.modified,
            item.atom?.updated,
          ),
          imageurl: dragItemImage(item),
          pubDate,
        },
        firstText(item.guid?.value, item.atom?.id),
        index,
        feedUrl,
      );
    }),
  };
}

function normalizeAtom(
  parsed: Extract<ParsedFeed, { format: 'atom' }>,
  feedUrl: string,
): NormalizedFeed {
  const feed = parsed.feed;
  const language = firstText(
    feed.dc?.language,
    feed.dc?.languages?.[0],
  );

  return {
    title: firstText(feed.title, feedUrl) ?? feedUrl,
    link: firstLink(feed.links),
    description: firstText(
      feed.subtitle,
      feed.dc?.description,
      feed.dc?.descriptions?.[0],
    ),
    language,
    copyright: firstText(feed.rights, feed.dc?.rights),
    lastBuildDate: firstDate(
      feed.updated,
      feed.dc?.date,
      feed.dc?.dates?.[0],
      feed.dcterms?.modified,
    ),
    imageurl: firstText(feed.logo, feed.icon),
    items: (feed.entries ?? []).map((entry, index) => {
      const pubDate = firstDate(
        entry.published,
        entry.updated,
        entry.dc?.date,
        entry.dc?.dates?.[0],
      );

      return withGuid(
        {
          title: firstText(
            entry.title,
            entry.dc?.title,
            entry.dc?.titles?.[0],
          ),
          link: firstLink(entry.links),
          description: firstText(
            entry.content,
            entry.summary,
            entry.dc?.description,
            entry.dc?.descriptions?.[0],
          ),
          language:
            firstText(entry.dc?.language, entry.dc?.languages?.[0]) ??
            language,
          copyright:
            firstText(entry.rights, entry.dc?.rights) ?? null,
          lastBuildDate: firstDate(
            entry.updated,
            pubDate,
            entry.dcterms?.modified,
          ),
          imageurl: dragItemImage(entry),
          pubDate,
        },
        firstText(entry.id),
        index,
        feedUrl,
      );
    }),
  };
}

function normalizeRdf(
  parsed: Extract<ParsedFeed, { format: 'rdf' }>,
  feedUrl: string,
): NormalizedFeed {
  const feed = parsed.feed;
  const language = firstText(
    feed.dc?.language,
    feed.dc?.languages?.[0],
  );
  const copyright = firstText(
    feed.dc?.rights,
    feed.media?.copyright?.value,
  );

  return {
    title: firstText(feed.title, feedUrl) ?? feedUrl,
    link: firstText(feed.link),
    description: firstText(
      feed.description,
      feed.dc?.description,
      feed.dc?.descriptions?.[0],
    ),
    language,
    copyright,
    lastBuildDate: firstDate(
      feed.atom?.updated,
      feed.dc?.date,
      feed.dc?.dates?.[0],
      feed.dcterms?.modified,
    ),
    imageurl: firstText(
      feed.image?.url,
      feed.media?.thumbnails?.[0]?.url,
    ),
    items: (feed.items ?? []).map((item, index) => {
      const pubDate = firstDate(
        item.atom?.published,
        item.dc?.date,
        item.dc?.dates?.[0],
        item.dcterms?.modified,
      );

      return withGuid(
        {
          title: firstText(item.title, item.dc?.title, item.dc?.titles?.[0]),
          link: firstText(
            item.link,
            firstLink(item.atom?.links),
            item.rdf?.about,
          ),
          description: firstText(
            item.description,
            item.content?.encoded,
            item.dc?.description,
            item.dc?.descriptions?.[0],
            item.atom?.summary,
            item.atom?.content,
          ),
          language:
            firstText(item.dc?.language, item.dc?.languages?.[0]) ?? language,
          copyright:
            firstText(item.dc?.rights, item.media?.copyright?.value) ??
            copyright,
          lastBuildDate: firstDate(
            item.atom?.updated,
            pubDate,
            item.dcterms?.modified,
          ),
          imageurl: dragItemImage(item),
          pubDate,
        },
        firstText(item.atom?.id, item.rdf?.about),
        index,
        feedUrl,
      );
    }),
  };
}

function normalizeJson(
  parsed: Extract<ParsedFeed, { format: 'json' }>,
  feedUrl: string,
): NormalizedFeed {
  const feed = parsed.feed;
  const language = firstText(feed.language);

  return {
    title: firstText(feed.title, feedUrl) ?? feedUrl,
    link: firstText(feed.home_page_url, feed.feed_url),
    description: firstText(feed.description),
    language,
    copyright: null,
    lastBuildDate: firstDate(feed.items?.[0]?.date_published),
    imageurl: firstText(feed.icon, feed.favicon),
    items: (feed.items ?? []).map((item, index) => {
      const pubDate = firstDate(item.date_published, item.date_modified);

      return withGuid(
        {
          title: firstText(item.title),
          link: firstText(item.url, item.external_url),
          description: firstText(
            item.content_html,
            item.content_text,
            item.summary,
          ),
          language: firstText(item.language) ?? language,
          copyright: null,
          lastBuildDate: firstDate(item.date_modified, pubDate),
          imageurl: firstText(item.image, item.banner_image),
          pubDate,
        },
        firstText(item.id),
        index,
        feedUrl,
      );
    }),
  };
}

export function normalizeFeed(parsed: ParsedFeed, feedUrl: string): NormalizedFeed {
  switch (parsed.format) {
    case 'rss':
      return normalizeRss(parsed, feedUrl);
    case 'atom':
      return normalizeAtom(parsed, feedUrl);
    case 'rdf':
      return normalizeRdf(parsed, feedUrl);
    case 'json':
      return normalizeJson(parsed, feedUrl);
  }
}

export async function storeFeed(
  feedUrl: string,
  feedContent: string,
): Promise<StoreFeedResult> {
  const parsed = parseFeed(feedContent);
  const feed = normalizeFeed(parsed, feedUrl);
  const db = await getDatabase();

  let inserted = 0;
  let skipped = 0;

  await db.withTransactionAsync(async () => {
    const existingAuthor = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM rssauthor WHERE feedurl = ?',
      feedUrl,
    );

    if (existingAuthor) {
      await db.runAsync(
        `UPDATE rssauthor
         SET title = ?, link = ?, description = ?, language = ?, copyright = ?, lastBuildDate = ?, imageurl = ?
         WHERE id = ?`,
        feed.title,
        feed.link,
        feed.description,
        feed.language,
        feed.copyright,
        feed.lastBuildDate,
        feed.imageurl,
        existingAuthor.id,
      );
    } else {
      await db.runAsync(
        `INSERT INTO rssauthor
         (title, link, description, language, copyright, lastBuildDate, imageurl, feedurl)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        feed.title,
        feed.link,
        feed.description,
        feed.language,
        feed.copyright,
        feed.lastBuildDate,
        feed.imageurl,
        feedUrl,
      );
    }

    const insertItem = await db.prepareAsync(
      `INSERT OR IGNORE INTO rssitem
       (title, link, description, language, copyright, lastBuildDate, imageurl, guid, pubDate, feedurl)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    try {
      for (const item of feed.items) {
        const result = await insertItem.executeAsync(
          item.title,
          item.link,
          item.description,
          item.language,
          item.copyright,
          item.lastBuildDate,
          item.imageurl,
          item.guid,
          item.pubDate,
          feedUrl,
        );

        if (result.changes > 0) {
          inserted += 1;
        } else {
          skipped += 1;
        }
      }
    } finally {
      await insertItem.finalizeAsync();
    }
  });

  return {
    format: parsed.format,
    feedTitle: feed.title,
    inserted,
    skipped,
    total: feed.items.length,
  };
}
