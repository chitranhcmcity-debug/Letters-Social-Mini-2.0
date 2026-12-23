import { useState } from "react";
export default function Comments({ name, comments, onChange }) {
  const [text, setText] = useState("");
  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const comment = { id: Date.now(), author: name, text: text.trim() };
    onChange([...comments, comment], "Bạn đã bình luận");
    setText("");
  }
  return (
    <section className="comments">
      {comments.map((comment) => (
        <div className="comment" key={comment.id}>
          <div>
            <b>{comment.author || name}</b>
            <div>{comment.text}</div>
          </div>
          <button
            aria-label="Xóa bình luận"
            onClick={() =>
              onChange(comments.filter((item) => item.id !== comment.id))
            }
          >
            <i aria-hidden="true" className="bi bi-trash" />
          </button>
        </div>
      ))}
      <form className="d-flex gap-2" onSubmit={handleSubmit}>
        <input
          className="form-control"
          aria-label="Viết bình luận"
          placeholder="Viết bình luận..."
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          className="btn btn-primary"
          disabled={!text.trim()}
          aria-label="Gửi bình luận"
        >
          <i aria-hidden="true" className="bi bi-send" />
        </button>
      </form>
    </section>
  );
}
