import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import Post from "./components/Post";
import { fetchFeedPosts } from "./modules/rss";

export default function Index() {
  const [feedXml, setFeedXml] = useState("");

  useEffect(() => {
    let mounted = true; //kontroluje, zda-li je obrazovka stále drawn, kdyby ne tak by to mohlo dělat problémy

    void fetchFeedPosts("https://danielmiessler.com/feed.rss")
      .then((data) => {
        if (mounted) {
          setFeedXml(data);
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
      <Text>{feedXml}</Text>
    </View>
  );
}
