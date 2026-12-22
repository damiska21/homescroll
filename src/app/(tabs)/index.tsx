import React, { useCallback, useEffect, useState } from "react";
import { ScrollView } from "react-native";
import Post from "../../components/Post";
import {
  getAuthors,
  getFeeds,
  type RssAuthor,
  type RssItem
} from "../../db/databaseHandler";

export default function Index() {
  const [posts, setPosts] = useState<RssItem[]>([]);
  const [feeds, setFeeds] = useState<RssAuthor[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadFeeds = useCallback(async () => {
    const [nextPosts, nextFeeds] = await Promise.all([
      getFeeds(),
      getAuthors(),
    ]);
    setPosts(nextPosts);
    setFeeds(nextFeeds);
  }, []);

  useEffect(() => {
    void loadFeeds().catch((error: unknown) => {
      console.error("Failed to load feeds:", error);
    });
  }, [loadFeeds]);

  const refreshFeeds = async () => {
    setRefreshing(true);
    try {
      // Reload the locally stored posts; fetching feeds remains a separate action.
      await loadFeeds();
    } catch (error) {
      console.error("Failed to refresh feeds:", error);
    } finally {
      setRefreshing(false);
    }
  };
  return (
    <>
      {/*
      <Button
        title="Clear Database"
        onPress={() => {
          void dropDatabase();
        }}
      />
      <Button
        title={refreshing ? "Refreshing…" : "Refresh posts"}
        disabled={refreshing}
        onPress={() => void refreshFeeds()}
      />*/}
      <ScrollView>
        {posts.map((post: RssItem) => (
          <Post
            key={post.id}
            id={post.id}
            type={feeds[post.feedid] ? feeds[post.feedid].type : "unknown"}
            title={post.title ?? ""}
            date={post.pubDate ?? ""}
            desc={post.description ?? ""}
          />
        ))}
      </ScrollView>
    </>
  );
}
