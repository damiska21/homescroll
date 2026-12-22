import React from "react";
import {
    Image,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

type PostProps = {
  id: number;
  type: string;
  title: string;
  desc: string;
  language: string;
  imageurl: string;
  feedurl: string;
};

export default function Author({
  id,
  type,
  title,
  desc,
  language,
  imageurl,
  feedurl,
}: PostProps) {
  const [editVisible, setEditVisible] = React.useState(false);
  const [draftFeedUrl, setDraftFeedUrl] = React.useState(feedurl);

  let sourceLabel: string;
  switch (type) {
    case "yt":
      sourceLabel = "▶ VIDEO";
      break;
    case "rss":
      sourceLabel = "RSS";
      break;
    case "unknown":
      sourceLabel = "?";
      break;
    default:
      sourceLabel = type.toUpperCase();
      break;
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${title || "feed"}`}
        onPress={() => {
          setDraftFeedUrl(feedurl);
          setEditVisible(true);
        }}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <View style={styles.header}>
          {imageurl ? (
            <Image
              accessibilityLabel={`${title || "Feed"} image`}
              source={{ uri: imageurl }}
              style={styles.image}
            />
          ) : null}
          <Text style={styles.source}>{sourceLabel}</Text>
          {language ? <Text style={styles.language}>{language}</Text> : null}
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text numberOfLines={3} style={styles.description}>
          {desc}
        </Text>
      </Pressable>

      <Modal
        animationType="fade"
        onRequestClose={() => setEditVisible(false)}
        transparent
        visible={editVisible}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit feed</Text>
            <Text style={styles.modalFeedTitle}>
              {title || "Untitled feed"}
            </Text>
            <Text style={styles.feedId}>Feed #{id}</Text>
            <Text style={styles.inputLabel}>Feed URL</Text>
            <TextInput
              accessibilityLabel="Feed URL"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              onChangeText={setDraftFeedUrl}
              placeholder="https://example.com/feed.xml"
              placeholderTextColor="#8b909b"
              style={styles.input}
              value={draftFeedUrl}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => setEditVisible(false)}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.saveButtonText}>Save changes</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setEditVisible(false)}
              style={({ pressed }) => [
                styles.deleteButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.deleteButtonText}>Delete feed</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setEditVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Text style={styles.notice}>
              These controls are a UI preview; changes are not saved yet.
            </Text>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderColor: "#e8e8ed",
    borderRadius: 14,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 7,
    padding: 16,
    shadowColor: "#172033",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  pressed: {
    opacity: 0.82,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  image: {
    backgroundColor: "#eef0f4",
    borderRadius: 18,
    height: 36,
    width: 36,
  },
  source: {
    backgroundColor: "#eef2ff",
    borderRadius: 6,
    color: "#4f46e5",
    fontSize: 11,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  language: {
    color: "#606674",
    fontSize: 12,
    marginLeft: "auto",
  },
  title: {
    color: "#202431",
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
    marginBottom: 6,
  },
  description: {
    color: "#606674",
    fontSize: 14,
    lineHeight: 20,
  },
  modalBackdrop: {
    alignItems: "center",
    backgroundColor: "rgba(18, 24, 38, 0.48)",
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    maxWidth: 440,
    padding: 22,
    width: "100%",
  },
  modalTitle: {
    color: "#202431",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  modalFeedTitle: {
    color: "#606674",
    fontSize: 14,
    marginBottom: 3,
  },
  feedId: {
    color: "#8b909b",
    fontSize: 12,
    marginBottom: 17,
  },
  inputLabel: {
    color: "#303544",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
  },
  input: {
    borderColor: "#d8dbe3",
    borderRadius: 10,
    borderWidth: 1,
    color: "#202431",
    fontSize: 15,
    minHeight: 48,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: "#4f46e5",
    borderRadius: 10,
    minHeight: 46,
    justifyContent: "center",
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  deleteButton: {
    alignItems: "center",
    borderColor: "#fecaca",
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 10,
    minHeight: 46,
    justifyContent: "center",
  },
  deleteButtonText: {
    color: "#b91c1c",
    fontSize: 15,
    fontWeight: "700",
  },
  cancelButton: {
    alignItems: "center",
    marginTop: 10,
    minHeight: 42,
    justifyContent: "center",
  },
  cancelButtonText: {
    color: "#606674",
    fontSize: 14,
    fontWeight: "600",
  },
  notice: {
    color: "#8b909b",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
    textAlign: "center",
  },
});
