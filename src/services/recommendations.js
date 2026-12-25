// Mỗi dòng là sở thích của một hồ sơ mẫu (userId từ 1 đến 10).
// Chỉ dùng chủ đề để tạo lịch sử giả lập, không dùng để tính độ tương đồng.
const preferences = [
  ["React", "JavaScript", "Công nghệ"],
  ["Học tập", "Chia sẻ học tập", "Chia sẻ"],
  ["UI/UX", "React", "Chia sẻ"],
  ["Công nghệ", "JavaScript", "UI/UX"],
  ["Chia sẻ", "UI/UX", "Học tập"],
  ["JavaScript", "React", "Chia sẻ học tập"],
  ["Chia sẻ học tập", "Học tập", "React"],
  ["Công nghệ", "UI/UX", "Chia sẻ"],
  ["Học tập", "JavaScript", "Chia sẻ học tập"],
  ["Chia sẻ", "Công nghệ", "Học tập"],
];

export function interactionScore(post) {
  const like = post.liked
    ? post.reaction && post.reaction !== "Thích"
      ? 3
      : 2
    : 0;
  return (
    like +
    (post.expandedOnce ? 1 : 0) +
    (post.comments?.length ? 4 : 0) +
    (post.copiedLink ? 5 : 0) +
    (post.saved ? 5 : 0)
  );
}

function sampleHistory(posts, interests, user) {
  const scores = new Map();
  for (const post of posts) {
    const preference = interests.indexOf(post.topic);
    if (post.userId === user || preference < 0) continue;
    // Cùng một bài luôn có cùng điểm mẫu, kể cả sau khi tải lại.
    const id = Number(String(post.id).replace("api-", ""));
    const variation = (id * (user + 3) + user * 7 + 5) % 13;
    if (variation < 11 - preference * 2) {
      scores.set(post.id, 5 - preference + (variation % 3));
    }
  }
  return scores;
}

export function cosineSimilarity(a, b) {
  let dot = 0,
    normA = 0,
    normB = 0;
  for (const [id, score] of a) {
    dot += score * (b.get(id) ?? 0);
    normA += score * score;
  }
  for (const score of b.values()) normB += score * score;
  return normA && normB ? dot / Math.sqrt(normA * normB) : 0;
}

export function recommend(posts, history = posts) {
  const candidates = posts.filter((post) => !post.mine);
  const mine = new Map(
    history
      .filter((p) => !p.mine && interactionScore(p))
      .map((p) => [p.id, interactionScore(p)]),
  );
  const peers = preferences.map((interests, i) => {
    const scores = sampleHistory(candidates, interests, i + 1);
    return { scores, similarity: cosineSimilarity(mine, scores) };
  });
  const nearest = peers
    .filter((p) => p.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);

  const ranked = candidates.map((post) => {
    const popularity = peers.filter((p) => p.scores.has(post.id)).length;
    const matches = nearest.filter((p) => p.scores.has(post.id));
    const score = matches.reduce(
      (sum, p) => sum + p.similarity * p.scores.get(post.id),
      0,
    );
    const seen = mine.has(post.id);
    const reason = seen
      ? "Bạn đã tương tác với bài này"
      : matches.length
        ? `${matches.length} hồ sơ mẫu có sở thích giống bạn đã tương tác`
        : popularity
          ? `${popularity} hồ sơ mẫu đã tương tác`
          : "Khám phá thêm";
    return { post, score, popularity, seen, reason };
  });
  ranked.sort(
    (a, b) =>
      Number(a.seen) - Number(b.seen) ||
      b.score - a.score ||
      b.popularity - a.popularity,
  );
  return {
    posts: ranked.map(({ post }) => post),
    reasons: new Map(ranked.map(({ post, reason }) => [post.id, reason])),
    neighbors: nearest.length,
  };
}
