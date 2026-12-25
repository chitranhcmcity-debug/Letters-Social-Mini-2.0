import { localizeSample } from "../data/samplePosts";

const API_URL = "https://jsonplaceholder.typicode.com/posts";

async function request(options) {
  const response = await fetch(API_URL, options);
  if (!response.ok) throw new Error("Lỗi HTTP " + response.status);
  return response.json();
}

export async function getPosts(signal) {
  const rows = await request({ signal });
  if (!Array.isArray(rows)) throw new Error("Danh sách không hợp lệ");
  return rows.map(({ id, userId, title, body }) => {
    if (
      !Number.isInteger(id) ||
      !Number.isInteger(userId) ||
      typeof title !== "string" ||
      typeof body !== "string"
    ) {
      throw new Error("Bài viết không hợp lệ");
    }
    return localizeSample({
      id: "api-" + id,
      userId,
      author: "Người dùng " + userId,
      topic: title,
      content: body,
      time: "JSONPlaceholder",
      avatar: import.meta.env.BASE_URL + "images/profile.svg",
    });
  });
}

export async function sendPost({ author, topic, content }, signal) {
  const result = await request({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ author, title: topic, body: content }),
    signal,
  });
  if (
    !Number.isInteger(result?.id) ||
    result.title !== topic ||
    result.body !== content
  ) {
    throw new Error("Phản hồi không hợp lệ");
  }
  return {
    serverId: result.id,
    author,
    topic: result.title,
    content: result.body,
  };
}
