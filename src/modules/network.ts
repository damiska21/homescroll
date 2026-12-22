import { Platform } from "expo";

export async function fetchRemoteUrl(
  url: string,
  accept = "*/*",
): Promise<Response> {
  const requestUrl =
    Platform.OS === "web"
      ? `http://localhost:8000/rss-feed?url=${encodeURIComponent(url)}`
      : url;
  const response = await fetch(requestUrl, { headers: { Accept: accept } });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response;
}
