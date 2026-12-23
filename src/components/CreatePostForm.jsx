import { useState, useRef } from "react";
import { topics } from "../data/posts";

const MAX_CONTENT_LENGTH = 250;

function sanitizeText(text) {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function validateForm(author, content) {
  const errors = {};
  if (!author) errors.author = "Vui lòng nhập tên tác giả.";
  else if (author.length < 2)
    errors.author = "Tên tác giả phải có ít nhất 2 ký tự.";
  if (!content) errors.content = "Nội dung bài viết không được để trống.";
  else if (content.length < 5)
    errors.content = "Nội dung cần tối thiểu 5 ký tự.";
  else if (content.length > MAX_CONTENT_LENGTH)
    errors.content = "Nội dung không được vượt quá 250 ký tự.";
  return errors;
}

export default function CreatePostForm({ onAddPost, post, onCancel }) {
  const [author, setAuthor] = useState(post?.author || "Trần Văn Minh Chí");
  const [topic, setTopic] = useState(post?.topic || "React");
  const [content, setContent] = useState(post?.content || "");
  const [errors, setErrors] = useState({});

  const fileRef = useRef(null);
  const [image, setImage] = useState(post?.image || "");
  const [reading, setReading] = useState(false);
  const [imageError, setImageError] = useState("");
  function chooseImage() {
    const file = fileRef.current.files[0];
    if (!file) return;
    fileRef.current.value = "";
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 1024 * 1024
    ) {
      setImageError("Hãy chọn ảnh JPG, PNG hoặc WebP tối đa 1 MB.");
      return;
    }
    setImageError("");
    setReading(true);
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.onerror = () => setImageError("Không đọc được ảnh.");
    reader.onloadend = () => setReading(false);
    reader.readAsDataURL(file);
  }
  const cleanAuthor = sanitizeText(author);
  const cleanContent = sanitizeText(content);
  const disabled =
    !cleanAuthor || !cleanContent || cleanContent.length > MAX_CONTENT_LENGTH;

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validateForm(cleanAuthor, cleanContent);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    onAddPost({ author: cleanAuthor, topic, content: cleanContent, image });
    setAuthor("");
    setTopic("React");
    setContent("");
  }

  return (
    <form className="panel composer" onSubmit={handleSubmit}>
      <h2 className="h5 fw-bold">
        {post ? "Chỉnh sửa bài viết" : "Bài viết mới"}
      </h2>
      <div className="row g-3">
        <div className="col-md-7">
          <label htmlFor={post ? "edit-author-" + post.id : "author"}>
            Tên tác giả
          </label>
          <input
            id={post ? "edit-author-" + post.id : "author"}
            className="form-control"
            placeholder="Nhập họ tên của bạn..."
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              setErrors({ ...errors, author: "" });
            }}
            onBlur={() =>
              setErrors({
                ...errors,
                author: validateForm(cleanAuthor, cleanContent).author,
              })
            }
          />
          {errors.author && (
            <small className="text-danger">{errors.author}</small>
          )}
        </div>
        <div className="col-md-5">
          <label htmlFor={post ? "edit-topic-" + post.id : "topic"}>
            Chủ đề
          </label>
          <select
            id={post ? "edit-topic-" + post.id : "topic"}
            className="form-select"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {topics.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={post ? "edit-content-" + post.id : "content"}>
            Nội dung bài viết ({content.length}/{MAX_CONTENT_LENGTH})
          </label>
          <textarea
            id={post ? "edit-content-" + post.id : "content"}
            className="form-control"
            rows="3"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setErrors({ ...errors, content: "" });
            }}
            onBlur={() =>
              setErrors({
                ...errors,
                content: validateForm(cleanAuthor, cleanContent).content,
              })
            }
          />
          {cleanContent.length > MAX_CONTENT_LENGTH ? (
            <small className="text-danger">
              Nội dung không được vượt quá 250 ký tự.
            </small>
          ) : (
            errors.content && (
              <small className="text-danger">{errors.content}</small>
            )
          )}
        </div>
      </div>
      <div className="mt-3">
        <input
          hidden
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={chooseImage}
        />
        <button
          type="button"
          className="link"
          disabled={reading}
          onClick={() => fileRef.current.click()}
        >
          <i aria-hidden="true" className="bi bi-image" />{" "}
          {image ? "Đổi ảnh" : "Thêm ảnh"}
        </button>
        {image && (
          <button
            type="button"
            className="ms-3"
            disabled={reading}
            onClick={() => {
              setImage("");
              setImageError("");
            }}
          >
            Xóa ảnh
          </button>
        )}
        <small>JPG, PNG hoặc WebP · Tối đa 1 MB</small>
        {imageError && <p className="text-danger">{imageError}</p>}
        {image && (
          <img src={image} className="post-image mt-2" alt="Xem trước" />
        )}
      </div>
      {post && (
        <button
          type="button"
          className="btn btn-outline-secondary mt-3 me-2"
          onClick={onCancel}
        >
          Hủy
        </button>
      )}
      <button disabled={disabled || reading} className="btn btn-primary mt-3">
        {post ? "Lưu thay đổi" : "Đăng bài"}
      </button>
    </form>
  );
}
