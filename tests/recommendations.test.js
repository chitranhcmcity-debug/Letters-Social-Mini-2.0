import test from "node:test";
import assert from "node:assert/strict";
import { localizeSample } from "../src/data/samplePosts.js";
import {
  cosineSimilarity,
  interactionScore,
  recommend,
} from "../src/services/recommendations.js";

const posts = Array.from({ length: 100 }, (_, i) =>
  localizeSample({ id: "api-" + (i + 1), userId: Math.floor(i / 10) + 1 }),
);

test("cosine handles empty, disjoint and proportional vectors", () => {
  const a = new Map([
    [1, 3],
    [2, 4],
  ]);
  assert.equal(cosineSimilarity(a, new Map()), 0);
  assert.equal(cosineSimilarity(a, new Map([[3, 2]])), 0);
  assert.equal(
    cosineSimilarity(
      a,
      new Map([
        [1, 6],
        [2, 8],
      ]),
    ),
    1,
  );
  assert.equal(cosineSimilarity(a, new Map([[2, 2]])), 0.8);
});

test("each interaction counts once and removed actions stop contributing", () => {
  const p = { liked: true, reaction: "Thích", comments: [{}, {}], saved: true };
  assert.equal(interactionScore(p), 11);
  assert.equal(interactionScore({ ...p, reaction: "😮 Wow" }), 12);
  assert.equal(
    interactionScore({ ...p, liked: false, saved: false, comments: [] }),
    0,
  );
  assert.equal(interactionScore({ expandedOnce: true, copiedLink: true }), 6);
});

test("cold start excludes own posts and supports each sample as a first signal", () => {
  const cold = recommend([...posts, { id: 999, mine: true, liked: true }]);
  assert.equal(cold.neighbors, 0);
  assert.equal(cold.posts.length, 100);
  for (const post of posts) {
    const result = recommend(posts, [{ ...post, saved: true }]);
    assert.ok(result.neighbors > 0 && result.neighbors <= 3);
    assert.equal(result.posts.at(-1).id, post.id);
  }
});

test("different histories reorder unseen posts without changing the original feed", () => {
  const top = (topic) =>
    recommend(
      posts,
      posts
        .filter((p) => p.topic === topic)
        .map((p) => ({ ...p, liked: true })),
    )
      .posts.slice(0, 5)
      .map((p) => p.id);
  assert.notDeepEqual(top("React"), top("Học tập"));
  assert.equal(posts[0].id, "api-1");
  assert.equal(recommend(posts).neighbors, 0);
});
