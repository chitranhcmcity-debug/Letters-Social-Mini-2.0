import { useState } from "react";
import Comments from "./Comments";
import CreatePostForm from "./CreatePostForm";

const reactions = ["Thích", "❤️ Yêu thích", "😆 Haha", "😮 Wow", "😢 Buồn"];
function timeAgo(date, now) {
  const minutes = Math.floor((now - date) / 60000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return minutes + " phút trước";
  if (minutes < 1440) return Math.floor(minutes / 60) + " giờ trước";
  return new Date(date).toLocaleDateString("vi-VN");
}

export default function PostCard({ post, now, onUpdate, onDelete, onTag }) {
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [editing, setEditing] = useState(false);
  const [menu, setMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [notice, setNotice] = useState("");
  const comments = post.comments || [];
  const isLongPost = post.content.length > 120;
  const content =
    expanded || !isLongPost ? post.content : post.content.slice(0, 120) + "...";

  function handleLike(reaction) {
    // Đổi từ cảm xúc này sang cảm xúc khác không tăng tổng lượt thích.
    const liked = !!reaction;
    let likes = post.likes;
    if (liked && !post.liked) likes++;
    if (!liked && post.liked) likes--;
    onUpdate(
      post.id,
      { liked, likes, reaction },
      liked ? "Bạn đã bày tỏ cảm xúc với bài của " + post.author : null,
    );
    setShowReactions(false);
  }
  async function share() {
    const link = location.href.split("#")[0] + "#post-" + post.id;
    try {
      await navigator.clipboard.writeText(link);
      setNotice(
        post.mine
          ? "Đã sao chép liên kết. Bài này chỉ có trên trình duyệt này."
          : "Đã sao chép liên kết bài viết.",
      );
    } catch {
      window.prompt("Sao chép liên kết bài viết", link);
    }
  }
  function saveEdit(data) {
    onUpdate(post.id, { ...data, edited: true }, "Bạn đã sửa bài viết");
    setEditing(false);
  }

  return (
    <article className="panel post-card">
      <div className="author">
        <img className="avatar" src={post.avatar} alt="" />
        <div>
          <strong>{post.author}</strong>{" "}
          <span className="topic">{post.topic}</span>
          <small>
            {post.mine ? timeAgo(post.id, now) : post.time} ·{" "}
            {post.mine ? "Trên thiết bị này" : "Bài mẫu"}{" "}
            {post.edited && " · Đã chỉnh sửa"} {post.pinned && " · Đã ghim"}
          </small>
        </div>
        {post.mine && (
          <button
            aria-label="Tùy chọn bài viết"
            aria-expanded={menu}
            className="ms-auto"
            onClick={() => setMenu(!menu)}
          >
            <i aria-hidden="true" className="bi bi-three-dots" />
          </button>
        )}
      </div>
      {menu && (
        <div className="actions">
          <button
            onClick={() => {
              setEditing(true);
              setMenu(false);
            }}
          >
            Chỉnh sửa
          </button>
          <button
            onClick={() => {
              onUpdate(post.id, { pinned: !post.pinned });
              setMenu(false);
            }}
          >
            {post.pinned ? "Bỏ ghim" : "Ghim bài viết"}
          </button>
          <button className="text-danger" onClick={() => onDelete(post.id)}>
            Xóa bài viết
          </button>
        </div>
      )}
      {editing ? (
        <CreatePostForm
          post={post}
          onAddPost={saveEdit}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <p className="post-content">
            {content.split(/(#[\p{L}\p{M}\d_]+)/gu).map((part, i) =>
              part.startsWith("#") && part.length > 1 ? (
                <button key={i} className="link" onClick={() => onTag(part)}>
                  {part}
                </button>
              ) : (
                part
              ),
            )}
            {isLongPost && (
              <button
                className="link ms-1"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Thu gọn" : "Xem thêm"}
              </button>
            )}
          </p>
          {post.image && (
            <img
              className="post-image"
              src={post.image}
              alt={"Ảnh bài viết của " + post.author}
            />
          )}
        </>
      )}
      {showReactions && (
        <div className="actions">
          {reactions.map((item) => (
            <button
              key={item}
              aria-pressed={post.reaction === item}
              onClick={() => handleLike(item === post.reaction ? "" : item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      <div className="tools">
        <button
          className="btn like-button"
          aria-pressed={post.liked}
          onClick={() => handleLike(post.liked ? "" : "Thích")}
        >
          {(!post.reaction || post.reaction === "Thích") && (
            <i
              aria-hidden="true"
              className={post.liked ? "bi bi-heart-fill" : "bi bi-heart"}
            />
          )}
          {post.liked
            ? post.reaction === "Thích"
              ? "Đã thích"
              : post.reaction
            : "Thích"}{" "}
          ({post.likes})
        </button>
        <button
          aria-label="Cảm xúc"
          aria-expanded={showReactions}
          onClick={() => setShowReactions(!showReactions)}
        >
          <i aria-hidden="true" className="bi bi-emoji-smile" />
        </button>
        <button
          aria-label="Bình luận"
          aria-expanded={showComments}
          onClick={() => setShowComments(!showComments)}
        >
          <i aria-hidden="true" className="bi bi-chat" /> <span>Bình luận</span>{" "}
          {comments.length}
        </button>
        <button aria-label="Chia sẻ" onClick={share}>
          <i aria-hidden="true" className="bi bi-send" /> <span>Chia sẻ</span>
        </button>
        <button
          className="ms-auto"
          aria-label={post.saved ? "Bỏ lưu" : "Lưu bài viết"}
          aria-pressed={!!post.saved}
          onClick={() =>
            onUpdate(
              post.id,
              { saved: !post.saved },
              !post.saved ? "Bạn đã lưu bài của " + post.author : null,
            )
          }
        >
          <i
            className={post.saved ? "bi bi-bookmark-fill" : "bi bi-bookmark"}
          />
        </button>
      </div>
      {notice && <small role="status">{notice}</small>}
      {showComments && (
        <Comments
          comments={comments}
          onChange={(items, message) =>
            onUpdate(post.id, { comments: items }, message)
          }
        />
      )}
    </article>
  );
}
