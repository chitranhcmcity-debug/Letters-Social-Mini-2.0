import { useRef, useState } from "react";
export default function Footer({ prefix }) {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");
  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const feedback = feedbackRef.current.value.trim();
    if (!feedback) {
      setNotice("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }
    try {
      const list = JSON.parse(localStorage.getItem(prefix + "feedback")) || [];
      localStorage.setItem(
        prefix + "feedback",
        JSON.stringify([...list, feedback]),
      );
      setNotice("Đã lưu góp ý trên thiết bị này: " + feedback);
    } catch {
      setNotice("Không thể lưu góp ý trên trình duyệt này.");
      return;
    }
    feedbackRef.current.value = "";
  }
  return (
    <footer className="text-center text-secondary small border-top mt-4 py-3">
      <form className="input-group mx-auto" onSubmit={handleFeedbackSubmit}>
        <input
          className="form-control"
          ref={feedbackRef}
          aria-label="Góp ý"
          placeholder="Góp ý nhanh cho lớp học..."
        />
        <button className="btn btn-primary">Gửi góp ý</button>
      </form>
      <p role="status" className="mt-2 text-break">
        {notice}
      </p>
      © 2026 | Letters Social Mini
    </footer>
  );
}
