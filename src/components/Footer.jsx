import { useRef, useState } from "react";

import AddressBook from "./AddressBook";

const developer = "chitranhcmcity-debug";
const github = `https://github.com/${developer}`;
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
      <AddressBook key={prefix} storageKey={prefix + "places"} />
      <div className="panel py-3">
        <div className="fw-semibold mb-2">
          Phát triển bởi{" "}
          <a href={github} target="_blank" rel="noopener noreferrer">
            <i className="bi bi-github" aria-hidden="true" /> @{developer}
          </a>
        </div>
        <nav className="d-flex flex-wrap justify-content-center gap-2 mb-3" aria-label="Liên kết GitHub">
          <a
            className="btn btn-sm btn-outline-primary"
            href={github + "/Letters-Social-Mini-2.0/archive/refs/heads/main.zip"}
            download
          >
            <i className="bi bi-download me-1" aria-hidden="true" /> Tải mã nguồn (.zip)
          </a>
          <a className="btn btn-sm btn-outline-primary" href={github + "?tab=repositories"} target="_blank" rel="noopener noreferrer">
            <i className="bi bi-folder2-open me-1" aria-hidden="true" /> Các dự án khác
          </a>
        </nav>
        © 2026 Letters Social Mini
      </div>
    </footer>
  );
}
