import type { RssItem } from "@/db/databaseHandler";
import { getFeed, saveFullArticle } from "@/db/databaseHandler";
import { fetchFullArticle } from "@/modules/fullArticle";
import { useLocalSearchParams } from "expo-router";
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import RenderHTML, { type CustomBlockRenderer } from "react-native-render-html";

const articleTagsStyles = {
  body: {
    color: "#242833",
    fontSize: 16,
    lineHeight: 25,
    whiteSpace: "normal" as const,
  },
  p: {
    marginTop: 0,
    marginBottom: 16,
  },
  h1: {
    color: "#171a22",
    fontSize: 30,
    fontWeight: "700" as const,
    lineHeight: 36,
    marginTop: 24,
    marginBottom: 12,
  },
  h2: {
    color: "#171a22",
    fontSize: 25,
    fontWeight: "700" as const,
    lineHeight: 32,
    marginTop: 22,
    marginBottom: 10,
  },
  h3: {
    color: "#202431",
    fontSize: 21,
    fontWeight: "700" as const,
    lineHeight: 28,
    marginTop: 20,
    marginBottom: 8,
  },
  h4: {
    color: "#202431",
    fontSize: 18,
    fontWeight: "700" as const,
    lineHeight: 25,
    marginTop: 18,
    marginBottom: 8,
  },
  h5: {
    color: "#202431",
    fontSize: 16,
    fontWeight: "700" as const,
    lineHeight: 23,
    marginTop: 16,
    marginBottom: 6,
  },
  h6: {
    color: "#202431",
    fontSize: 15,
    fontWeight: "700" as const,
    lineHeight: 22,
    marginTop: 16,
    marginBottom: 6,
  },
  a: {
    color: "#2563eb",
    textDecorationLine: "underline" as const,
  },
  ul: {
    marginTop: 0,
    marginBottom: 16,
    paddingLeft: 24,
  },
  ol: {
    marginTop: 0,
    marginBottom: 16,
    paddingLeft: 24,
  },
  li: {
    marginBottom: 6,
  },
  blockquote: {
    borderLeftColor: "#cbd5e1",
    borderLeftWidth: 3,
    color: "#596273",
    marginVertical: 16,
    paddingLeft: 14,
  },
  strong: {
    fontWeight: "700" as const,
  },
  b: {
    fontWeight: "700" as const,
  },
  em: {
    fontStyle: "italic" as const,
  },
  i: {
    fontStyle: "italic" as const,
  },
};

const ArticleAnchorsContext = createContext<{
  articleViewRef: React.RefObject<React.ComponentRef<typeof View> | null>;
  headingPositions: React.RefObject<Record<string, number>>;
} | null>(null);

const HeadingRenderer: CustomBlockRenderer = ({
  TDefaultRenderer,
  tnode,
  ...rendererProps
}) => {
  const anchors = useContext(ArticleAnchorsContext);
  const headingRef = React.useRef<React.ComponentRef<typeof View>>(null);
  const headingId = tnode.attributes.id;

  return (
    <View
      ref={headingRef}
      collapsable={false}
      onLayout={() => {
        const articleView = anchors?.articleViewRef.current;
        const headingView = headingRef.current;
        if (!headingId || !articleView || !headingView || !anchors) return;

        headingView.measureLayout(
          articleView,
          (_x, y) => {
            anchors.headingPositions.current[headingId] = y;
          },
          () => undefined,
        );
      }}
    >
      <TDefaultRenderer {...rendererProps} tnode={tnode} />
    </View>
  );
};

export default function FeedDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { width } = useWindowDimensions();
  const scrollViewRef =
    React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const articleViewRef = React.useRef<React.ComponentRef<typeof View>>(null);
  const headingPositions = React.useRef<Record<string, number>>({});
  const [item, setItem] = useState<RssItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullArticleErrorId, setFullArticleErrorId] = useState<number | null>(
    null,
  );
  const [fullArticleAttempt, setFullArticleAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    if (!id) {
      return () => {
        active = false;
      };
    }

    setLoading(true);
    void getFeed(id)
      .then((items) => {
        if (active) {
          headingPositions.current = {};
          setItem(items[0] ?? null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!item?.link || item.content) return;

    let active = true;

    void fetchFullArticle(item.link)
      .then(async (articleHtml) => {
        if (!articleHtml) {
          throw new Error("No readable article content was found.");
        }
        if (!active) return;

        await saveFullArticle(item.id, articleHtml);
        if (active) {
          setItem((currentItem) =>
            currentItem?.id === item.id
              ? { ...currentItem, content: articleHtml }
              : currentItem,
          );
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setFullArticleErrorId(item.id);
          console.warn("Could not fetch full article", error);
        }
      });

    return () => {
      active = false;
    };
  }, [fullArticleAttempt, item?.content, item?.id, item?.link]);

  const content = item?.content || item?.description || "";
  const isLoading = Boolean(id) && loading;
  const fullArticleLoading =
    Boolean(item?.link) && !item?.content && fullArticleErrorId !== item?.id;
  const fullArticleError = Boolean(item) && fullArticleErrorId === item?.id;

  const handleAnchorPress = (
    _event: unknown,
    href: string,
    htmlAttribs: Record<string, string>,
  ) => {
    let targetId: string | undefined;
    const rawHref = htmlAttribs.href;

    if (rawHref && item?.link) {
      try {
        const target = new URL(rawHref, item.link);
        const article = new URL(item.link);
        if (
          target.origin === article.origin &&
          target.pathname === article.pathname &&
          target.hash
        ) {
          targetId = decodeURIComponent(target.hash.slice(1));
        }
      } catch {
        // Let malformed or non-web URLs fall through to the normal link handler.
      }
    } else if (rawHref?.startsWith("#")) {
      targetId = decodeURIComponent(rawHref.slice(1));
    }

    const headingY = targetId ? headingPositions.current[targetId] : undefined;
    if (headingY !== undefined) {
      scrollViewRef.current?.scrollTo({ y: headingY, animated: true });
      return;
    }

    void Linking.openURL(href).catch((error: unknown) => {
      console.warn("Could not open article link", error);
    });
  };

  return (
    <ScrollView ref={scrollViewRef}>
      <View ref={articleViewRef} collapsable={false} style={{ padding: 20 }}>
        {isLoading ? (
          <ActivityIndicator />
        ) : item ? (
          <>
            <Text style={{ fontSize: 24, fontWeight: "700" }}>
              {item.title ?? "Untitled"}
            </Text>
            <Text>{item.pubDate}</Text>
            {fullArticleLoading ? (
              <Text>Fetching full article…</Text>
            ) : fullArticleError ? (
              <View>
                <Text>
                  Could not extract the full article. Showing feed content.
                </Text>
                <Pressable
                  onPress={() => {
                    setFullArticleErrorId(null);
                    setFullArticleAttempt((count) => count + 1);
                  }}
                >
                  <Text style={{ color: "#2563eb", marginVertical: 8 }}>
                    Retry full article
                  </Text>
                </Pressable>
              </View>
            ) : null}
            {item.link ? (
              <Pressable
                onPress={() => {
                  if (item.link) void Linking.openURL(item.link);
                }}
              >
                <Text style={{ color: "#2563eb", marginVertical: 8 }}>
                  Open original article
                </Text>
              </Pressable>
            ) : null}
            {content ? (
              <ArticleAnchorsContext.Provider
                value={{ articleViewRef, headingPositions }}
              >
                <RenderHTML
                  contentWidth={width - 40}
                  defaultTextProps={{ selectable: true }}
                  tagsStyles={articleTagsStyles}
                  renderers={{
                    h1: HeadingRenderer,
                    h2: HeadingRenderer,
                    h3: HeadingRenderer,
                    h4: HeadingRenderer,
                    h5: HeadingRenderer,
                    h6: HeadingRenderer,
                  }}
                  renderersProps={{ a: { onPress: handleAnchorPress } }}
                  source={{ html: content, baseUrl: item.link ?? undefined }}
                />
              </ArticleAnchorsContext.Provider>
            ) : (
              <Text>No content available.</Text>
            )}
          </>
        ) : (
          <Text>{id ? "Item not found." : "No item ID was provided."}</Text>
        )}
      </View>
    </ScrollView>
  );
}
