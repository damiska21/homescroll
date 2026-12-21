import React, { useEffect, useState } from "react";
import { Button, ScrollView } from "react-native";
import Post from "../components/Post";
import {
  dropDatabase,
  getDatabase,
  type RssAuthor,
  type RssItem,
} from "../db/databaseHandler";
import { storeFeed } from "../db/feedhandler";

export default function Index() {
  const [posts, setPosts] = useState<RssItem[]>([]);
  const [feeds, setFeeds] = useState<RssAuthor[]>([]);
  const [reload, setReload] = useState(1);

  useEffect(() => {
    void getDatabase().then(async (db) => {
      setPosts(
        await db.getAllAsync<RssItem>(
          "SELECT * FROM rssitem ORDER BY substr(pubDate, 7, 4) DESC, substr(pubDate, 4, 2) DESC, substr(pubDate, 1, 2) DESC",
        ),
      );
      setFeeds(await db.getAllAsync<RssAuthor>("SELECT * FROM rssauthor"));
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
