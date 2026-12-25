import { useEffect } from "react";
import PostCard from "./PostCard";
export default function NewsFeed({
  name,
  posts,
  reasons,
  page,
  hasFilters,
  now,
  onUpdate,
  onDelete,
  onTag,
}) {
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);
  if (posts.length === 0) {
    let text = "Chưa có bài viết nào. Hãy đăng bài đầu tiên!";
    if (page === "shorts") text = "Chưa có video. Chọn Tạo video để đăng đoạn phim đầu tiên.";
    if (page === "saved")
      text = "Nhấn biểu tượng dấu trang trên bài viết để lưu vào đây.";
    if (page.startsWith("post-"))
      text = "Không tìm thấy bài viết trên trình duyệt này.";
    if (hasFilters) text = "Không tìm thấy bài viết phù hợp.";
    return <p className="panel">{text}</p>;
  }
  return (
    <section>
      {posts.map((post) => (
        <PostCard
          name={name}
          key={post.id}
          post={post}
          reason={reasons?.get(post.id)}
          now={now}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onTag={onTag}
        />
      ))}
    </section>
  );
}
