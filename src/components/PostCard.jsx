import { useEffect, useRef, useState } from "react";
import Comments from "./Comments";
import CreatePostForm from "./CreatePostForm";

const reactions = ["Thích", "❤️ Yêu thích", "😆 Haha", "😮 Wow", "😢 Buồn"];
function reactionIcon(reaction) {
  return reaction === "Thích" ? "👍" : reaction.split(" ")[0];
}

// Mỗi cặp là khoảng bay ngang và độ cao của một biểu tượng.
const paths = [
  [-56, 76],
  [48, 100],
  [-22, 131],
  [15, 85],
  [72, 67],
  [-38, 101],
  [27, 140],
];
function timeAgo(date, now) {
  const minutes = Math.floor((now - date) / 60000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return minutes + " phút trước";
  if (minutes < 1440) return Math.floor(minutes / 60) + " giờ trước";
  return new Date(date).toLocaleDateString("vi-VN");
}

export default function PostCard({
  name,
  post,
  now,
  onUpdate,
  onDelete,
  onTag,
}) {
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

  const [burst, setBurst] = useState(null);

  const pressTimer = useRef(null);
  const longPress = useRef(false);

  function stopPress() {
    clearTimeout(pressTimer.current);
  }
  const closeTimer = useRef(null);
  useEffect(
    () => () => {
      stopPress();
      clearTimeout(closeTimer.current);
    },
    [],
  );

  function startPress(e) {
    longPress.current = false;
    if (e.pointerType !== "touch") return;
    e.currentTarget.focus({ preventScroll: true });
    pressTimer.current = setTimeout(() => {
      longPress.current = true;
      setShowReactions(true);
    }, 400);
  }

  function handleLike(reaction) {
    // Đổi từ cảm xúc này sang cảm xúc khác không tăng tổng lượt thích.
    const liked = !!reaction;
    setBurst(
      liked && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? { id: Date.now(), icon: reactionIcon(reaction) }
        : null,
    );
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
          name={name}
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
      <div className="tools">
        <div
          className="reaction-picker"
          onPointerEnter={(e) => {
            clearTimeout(closeTimer.current);
            if (e.pointerType === "mouse") setShowReactions(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") {
              closeTimer.current = setTimeout(
                () => setShowReactions(false),
                300,
              );
            }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              setShowReactions(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setShowReactions(false);
              e.currentTarget.querySelector(".like-button").focus();
            }
          }}
        >
          <button
            className="btn like-button"
            aria-pressed={post.liked}
            aria-expanded={showReactions}
            aria-description="Rê chuột, nhấn giữ hoặc nhấn phím mũi tên lên để chọn cảm xúc"
            onPointerDown={startPress}
            onPointerUp={stopPress}
            onPointerCancel={stopPress}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setShowReactions(true);
              }
            }}
            onClick={(e) => {
              if (longPress.current && e.detail > 0) return;
              handleLike(post.liked ? "" : "Thích");
            }}
          >
            {burst &&
              paths.map(([x, y], index) => (
                <span
                  key={burst.id + "-" + index}
                  aria-hidden="true"
                  className="flying-reaction"
                  style={{
                    "--x": x + "px",
                    "--y": -y + "px",
                    "--tilt": x / 3 + "deg",
                    animationDelay: index * 45 + "ms",
                    fontSize: 17 + (index % 3) * 4 + "px",
                  }}
                  onAnimationEnd={() => {
                    if (index === paths.length - 1) setBurst(null);
                  }}
                >
                  {burst.icon}
                </span>
              ))}
            {(!post.reaction || post.reaction === "Thích") && (
              <i
                aria-hidden="true"
                className={
                  post.liked
                    ? "bi bi-hand-thumbs-up-fill"
                    : "bi bi-hand-thumbs-up"
                }
              />
            )}
            {post.liked
              ? post.reaction === "Thích"
                ? "Đã thích"
                : post.reaction
              : "Thích"}{" "}
            ({post.likes})
          </button>
          {showReactions && (
            <div className="reaction-popover">
              <div
                className="reaction-list"
                role="group"
                aria-label="Chọn cảm xúc"
              >
                {reactions.map((item) => {
                  const icon = reactionIcon(item);
                  const label =
                    item === "Thích"
                      ? item
                      : item.split(" ").slice(1).join(" ");
                  return (
                    <button
                      key={item}
                      type="button"
                      title={label}
                      aria-label={label}
                      aria-pressed={post.reaction === item}
                      onClick={() =>
                        handleLike(item === post.reaction ? "" : item)
                      }
                    >
                      {icon}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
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
          name={name}
          comments={comments}
          onChange={(items, message) =>
            onUpdate(post.id, { comments: items }, message)
          }
        />
      )}
    </article>
  );
}
