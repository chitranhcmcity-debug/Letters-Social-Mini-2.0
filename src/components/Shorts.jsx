import { useEffect, useRef, useState } from "react";
import { clipFile } from "../services/clips";

const profile = import.meta.env.BASE_URL + "images/profile.svg";

export function Clip({ fileKey, thumbnail = false }) {
  const [src, setSrc] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let url;
    clipFile("get", fileKey)
      .then((file) => {
        if (!active) return;
        if (!file) return setFailed(true);
        url = URL.createObjectURL(file);
        setSrc(url);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [fileKey]);
  if (failed) return <small>Không đọc được video trên thiết bị này.</small>;
  return (
    <video
      className="short-player"
      src={src ? src + "#t=0.001" : undefined}
      playsInline
      controls={!thumbnail}
      muted={thumbnail}
      preload="metadata"
      onError={() => setFailed(true)}
    />
  );
}

export function ShortComposer({ onPublish, onClose }) {
  const dialog = useRef(null);
  const [file, setFile] = useState(null);
  const [src, setSrc] = useState("");
  const [caption, setCaption] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function choose(e) {
    const next = e.target.files[0];
    if (!next) return;
    e.target.value = "";
    setReady(false);
    setError("");
    setSrc("");
    setFile(null);
    if (!next.type.startsWith("video/") || next.size > 50 * 1024 * 1024)
      return setError("Chọn tệp video tối đa 50 MB.");
    setFile(next);
  }
  async function publish(e) {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    try {
      await onPublish(file, caption.trim() || "Video ngắn");
    } catch {
      setBusy(false);
      setError(
        "Không lưu được video. Hãy kiểm tra dung lượng và quyền lưu trữ của trình duyệt.",
      );
    }
  }
  return (
    <dialog
      className="short-dialog"
      ref={dialog}
      aria-labelledby="short-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <form onSubmit={publish}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 id="short-title">Tạo video ngắn</h2>
          <button
            type="button"
            aria-label="Đóng"
            disabled={busy}
            onClick={onClose}
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <fieldset disabled={busy}>
          <label className="clip-pick">
            <i className="bi bi-camera-reels-fill" />{" "}
            {file ? "Đổi video" : "Chọn video"}
            <input
              className="visually-hidden"
              type="file"
              accept="video/*"
              onChange={choose}
            />
          </label>
          <small className="my-2">
            Tối đa 60 giây · 50 MB. Chỉ tài khoản này xem được trong trình duyệt
            hiện tại.
          </small>
          {src && (
            <video
              key={src}
              className="short-player"
              src={src}
              controls
              playsInline
              onLoadedMetadata={({ currentTarget: v }) => {
                if (
                  !v.videoWidth ||
                  !Number.isFinite(v.duration) ||
                  v.duration <= 0 ||
                  v.duration > 60
                )
                  setError("Chọn video có thời lượng hợp lệ, tối đa 60 giây.");
                else setReady(true);
              }}
              onError={() => {
                setReady(false);
                setError("Video không phát được. Hãy thử MP4 hoặc WebM.");
              }}
            />
          )}
          {error && (
            <p role="alert" className="text-danger">
              {error}
            </p>
          )}
          <textarea
            className="form-control my-3"
            aria-label="Chú thích"
            placeholder="Viết chú thích…"
            maxLength={250}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
          <button className="btn btn-primary w-100" disabled={!ready}>
            {busy ? "Đang lưu…" : "Đăng video"}
          </button>
        </fieldset>
      </form>
    </dialog>
  );
}

export function StoryStrip({ posts, onCreate }) {
  const stories = posts.filter((p) => p.clipKey || p.image).slice(0, 16);
  return (
    <section className="story-strip" aria-label="Tin ảnh và video ngắn">
      <button className="story create-story" onClick={onCreate}>
        <img src={profile} alt="" />
        <i className="bi bi-plus-lg" aria-hidden="true" />
        <strong>Tạo video</strong>
      </button>
      {stories.map((p) => (
        <a key={p.id} className="story" href={"#post-" + p.id}>
          {p.clipKey ? (
            <Clip fileKey={p.clipKey} thumbnail />
          ) : (
            <img src={p.image} alt="" />
          )}
          <img className="story-avatar" src={p.avatar} alt="" />
          {p.clipKey && (
            <i className="bi bi-play-circle-fill" aria-label="Video" />
          )}
          <strong>{p.author}</strong>
        </a>
      ))}
    </section>
  );
}
