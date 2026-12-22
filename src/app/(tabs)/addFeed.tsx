import Author from "@/components/Author";
import FloatingButton from "@/components/FloatingButton";
import { getAuthors, type RssAuthor } from "@/db/databaseHandler";
import { storeFeed } from "@/db/feedhandler";
import { SymbolView } from "expo-symbols";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
export default function AddFeed() {
  const [authors, setAuthors] = useState<RssAuthor[]>([]);
  const [editVisible, setEditVisible] = React.useState(false);
  const [draftFeedUrl, setDraftFeedUrl] = React.useState("");

  useEffect(() => {
    let active = true;
    void getAuthors()
      .then((loadedAuthors) => {
        if (active) setAuthors(loadedAuthors);
      })
      .catch((error: unknown) => {
        console.error("Failed to load feeds:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <FlatList
        contentContainerStyle={styles.feedList}
        data={authors}
        keyExtractor={(author) => String(author.id)}
        renderItem={({ item: author }) => (
          <Author
            id={author.id}
            type={author.type}
            title={author.title ?? ""}
            desc={author.description ?? ""}
            language={author.language ?? ""}
            imageurl={author.imageurl ?? ""}
            feedurl={author.feedurl ?? ""}
          />
        )}
        style={styles.feedListView}
      />

      <FloatingButton
        onClick={() => setEditVisible(true)}
        icon={
          <SymbolView
            name={{ web: "add", ios: "plus", android: "add" }}
            size={28}
            tintColor="white"
          />
        }
      />
      <Modal
        animationType="fade"
        onRequestClose={() => setEditVisible(false)}
        transparent
        visible={editVisible}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add feed</Text>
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
              onPress={() => {
                storeFeed(draftFeedUrl);
                setEditVisible(false);
              }}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.saveButtonText}>Add</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setEditVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  feedList: {
    paddingBottom: 96,
    paddingTop: 8,
  },
  feedListView: {
    flex: 1,
  },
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
});
