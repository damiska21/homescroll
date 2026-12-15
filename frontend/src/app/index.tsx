import { useEffect, useState } from "react";
import { ScrollView } from "react-native";
import Post from "./components/Post";
import { getDatabase, type RssItem } from "./db/databaseHandler";

export default function Index() {
  const [posts, setPosts] = useState<RssItem[]>([]);

  useEffect(() => {
    void getDatabase().then(async (db) => {
      setPosts(
        await db.getAllAsync<RssItem>(
          "SELECT * FROM rssitem ORDER BY pubDate ASC",
        ),
      );
    });
  }, []);

  return (
    <ScrollView>
      {posts.map((post) => (
        <Post
          key={post.id}
          type={post.feedurl?.includes("youtube") ? "yt" : "rss"}
          title={post.title ?? ""}
          desc={post.description ?? ""}
        />
      ))}
    </ScrollView>
  );
}
