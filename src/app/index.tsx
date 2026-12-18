import React, { useEffect, useState } from "react";
import { Button, ScrollView } from "react-native";
import Post from "./components/Post";
import { dropDatabase, getDatabase, type RssAuthor, type RssItem } from "./db/databaseHandler";
import { storeFeed } from "./db/feedhandler";

export default function Index() {
  const [posts, setPosts] = useState<RssItem[]>([]);
  const [feeds, setFeeds] = useState<RssAuthor[]>([]);

  useEffect(() => {
    void getDatabase().then(async (db) => {
      setPosts(
        await db.getAllAsync<RssItem>(
          "SELECT * FROM rssitem ORDER BY pubDate ASC",
        ),
      );
      setFeeds(
        await db.getAllAsync<RssAuthor>(
          "SELECT * FROM rssauthor",
        ),
      );
    });
  }, []);

  return (
    <>
    <Button
      title="Clear Database"
      onPress={() => {
        void dropDatabase();
      }}
    />
    <Button
      title="Fetch Feed"
      onPress={() => {
        void storeFeed("https://danielmiessler.com/feed.rss");
      }}
    />
    <ScrollView>
      {posts.map((post: RssItem) => (
        <Post
          key={post.id}
          type={feeds[post.feedid] ? feeds[post.feedid].type : "rss"}
          title={post.title ?? ""}
          desc={post.description ?? ""}
        />
      ))}
    </ScrollView>
    </>
  );
}
