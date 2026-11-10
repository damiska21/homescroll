import { useEffect, useState } from "react";
import { View } from "react-native";
import Post from "./components/Post";
import { FeedPost, fetchFeedPosts } from "./modules/rss";

export default function Index() {
  const [posts, setPosts] = useState<FeedPost[]>([]);

  useEffect(() => {
    let mounted = true;

    void fetchFeedPosts("https://danielmiessler.com/feed.rss")
      .then((data) => {
        if (mounted) {
          setPosts(data);
        }
      })
      .catch((error) => {
        console.error("Failed to load RSS posts", error);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View>
      <Post type="yt" title="něco" desc="popisek" />
      {posts.map((post) => (
        <Post
          key={post.id}
          type={post.type}
          title={post.title}
          desc={post.desc}
        />
      ))}
    </View>
  );
}
