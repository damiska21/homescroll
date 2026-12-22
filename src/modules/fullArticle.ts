import { fetchRemoteUrl } from "@/modules/network";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";

const MAX_ARTICLE_HTML_LENGTH = 3 * 1024 * 1024;

export async function fetchFullArticle(url: string): Promise<string | null> {
  const articleUrl = new URL(url);
  if (articleUrl.protocol !== "http:" && articleUrl.protocol !== "https:") {
    throw new Error("Only HTTP and HTTPS article links are supported.");
  }

  const response = await fetchRemoteUrl(
    articleUrl.toString(),
    "text/html,application/xhtml+xml",
  );
  const contentLength = Number(response.headers.get("content-length"));
  if (contentLength > MAX_ARTICLE_HTML_LENGTH) {
    throw new Error("The article page is too large to process.");
  }

  const html = await response.text();
  if (html.length > MAX_ARTICLE_HTML_LENGTH) {
    throw new Error("The article page is too large to process.");
  }

  const { document } = parseHTML(html, {
    location: { href: articleUrl.toString() },
  });
  const article = new Readability(document, { charThreshold: 80 }).parse();
  const textContent = article?.textContent?.trim() ?? "";
  if (!article?.content || textContent.length < 80) {
    return null;
  }

  return article.content;
}
