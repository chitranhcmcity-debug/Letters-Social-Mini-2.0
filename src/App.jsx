import { useState, useEffect } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import CreatePostForm from "./components/CreatePostForm";
import { initialPosts, topics } from "./data/posts";
import { localizeSample } from "./data/samplePosts";
import { recommend } from "./services/recommendations";
import { getPosts, sendPost } from "./services/postService";
import { findUser } from "./accounts";
import TetBanner from "./components/TetBanner";
import Login from "./components/Login";
import { ShortComposer, StoryStrip } from "./components/Shorts";
import { clipFile } from "./services/clips";
import "./social.css";
import { flushSync } from "react-dom";
const titles = {
  home: "Bảng tin",
  shorts: "Video ngắn",
  foryou: "Dành cho bạn",
  explore: "Khám phá",
  saved: "Đã lưu",
  profile: "Cá nhân",
  alerts: "Thông báo",
  settings: "Cài đặt",
};
function readPage() {
  return location.hash.slice(1) || "home";
}

function readList(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : fallback;
  } catch {
    return fallback;
  }
}
function SocialPage({ user, onLogout }) {
  // Giữ dữ liệu cũ của tài khoản mẫu.
  const prefix =
    user.username === "minhchi"
      ? "letters."
      : "letters.data." + user.username + ".";
  const [posts, setPosts] = useState(() =>
    readList(prefix + "posts", initialPosts).map(localizeSample),
  );
  const [alerts, setAlerts] = useState(() => readList(prefix + "alerts", []));
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem(prefix + "theme") === "dark";
    } catch {
      return false;
    }
  });
  const [storageError, setStorageError] = useState(false);
  const [page, setPage] = useState(readPage);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showShort, setShowShort] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [rankingHistory, setRankingHistory] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setLoadError("");
    getPosts(signal)
      .then((rows) => {
        if (signal.aborted) return;
        setPosts((current) => {
          // Giữ lượt thích, bình luận và dấu trang khi tải lại.
          const previous = new Map(current.map((post) => [post.id, post]));
          const local = current.filter(
            (post) => !String(post.id).startsWith("api-"),
          );
          return local.concat(
            rows.map((row) => ({
              likes: 0,
              liked: false,
              ...previous.get(row.id),
              ...row,
            })),
          );
        });
      })
      .catch((error) => {
        if (!signal.aborted)
          setLoadError("Không tải được bài viết từ API. " + error.message);
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    document.title = "Letters Social - " + posts.length + " bài viết";
  }, [posts.length]);
  useEffect(() => {
    try {
      localStorage.setItem(prefix + "posts", JSON.stringify(posts));
      localStorage.setItem(prefix + "alerts", JSON.stringify(alerts));
      localStorage.setItem(prefix + "theme", dark ? "dark" : "light");
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [posts, alerts, dark]);

  function clearFilters() {
    setQuery("");
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
  }
  function resetView() {
    setShowShort(false);
    setFiltersOpen(false);
    setRankingHistory(null);
    clearFilters();
    setShowAllAlerts(false);
    setShowFeed(true);
    setShowForm(false);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    function changePage() {
      setPage(readPage());
      resetView();
    }
    window.addEventListener("hashchange", changePage);
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => {
      window.removeEventListener("hashchange", changePage);
      clearInterval(timer);
    };
  }, []);

  function notify(text, id) {
    setAlerts((list) =>
      [{ text, id, read: false, time: Date.now() }, ...list].slice(0, 30),
    );
  }
  async function handleAddPost(data, signal) {
    const saved = await sendPost(data, signal);
    if (signal.aborted) return;
    const newPost = {
      ...saved,
      image: data.image,
      location: data.location,
      // API mô phỏng có thể trả cùng serverId cho nhiều lần POST.
      id: Date.now(),
      mine: true,
      avatar: import.meta.env.BASE_URL + "images/profile.svg",
      likes: 0,
      liked: false,
      comments: [],
    };
    setPosts((current) => [newPost, ...current]);
    notify("Bạn đã đăng một bài viết mới", newPost.id);
    location.hash = "home";
    resetView();
  }
  // Chỉ thay các thuộc tính cần sửa trên bài có id tương ứng.
  function updatePost(id, changes, message) {
    // Giữ vị trí bài đang đọc cho đến khi người dùng cập nhật gợi ý.
    if (page === "foryou") setRankingHistory((old) => old ?? posts);
    setPosts((current) =>
      current.map((post) => (post.id === id ? { ...post, ...changes } : post)),
    );
    if (message) notify(message, id);
  }
  async function publishShort(file, content) {
    const id = Date.now();
    const clipKey = prefix + id + "-" + crypto.randomUUID();
    const post = {
      id, clipKey, content, author: user.name, topic: "Chia sẻ", mine: true,
      avatar: import.meta.env.BASE_URL + "images/profile.svg",
      likes: 0, liked: false, comments: [],
    };
    await clipFile("put", clipKey, file);
    try {
      localStorage.setItem(prefix + "posts", JSON.stringify([post, ...posts]));
    } catch (error) {
      await clipFile("delete", clipKey);
      throw error;
    }
    setPosts(current => [post, ...current]);
    notify("Bạn đã đăng video ngắn", id);
    resetView();
  }
  async function handleDelete(id) {
    if (window.confirm("Xóa bài viết này?")) {
      const target = posts.find(p => p.id === id && p.mine);
      if (target?.clipKey) {
        try {
          await clipFile("delete", target.clipKey);
        } catch {
          window.alert("Không thể xóa video. Vui lòng thử lại.");
          return;
        }
      }
      setPosts((current) =>
        current.filter((post) => post.id !== id || !post.mine),
      );
      setAlerts((list) => list.filter((item) => item.id !== id));
      if (page.startsWith("post-")) location.hash = "home";
    }
  }

  function filterHome(tag, topic) {
    if (page !== "home") {
      history.pushState(null, "", "#home");
      setPage("home");
    }
    resetView();
    setQuery(tag);
    setSelectedTopic(topic);
  }
  const [showAllAlerts, setShowAllAlerts] = useState(false);
  const alertLimit = 5;
  const visibleAlerts = showAllAlerts ? alerts : alerts.slice(0, alertLimit);
  const unread = alerts.filter((item) => !item.read).length;
  const keyword = query.trim().toLowerCase();
  const hasFilters = keyword !== "" || selectedTopic !== "Tất cả" || likedOnly;
  const detail = page.startsWith("post-");
  const feedPage = page !== "settings" && page !== "alerts";
  const suggestions = page === "foryou" ? recommend(posts, rankingHistory ?? posts) : null;
  const pagePosts = suggestions?.posts ?? posts.filter((post) => {
    if (detail) return page === "post-" + post.id;
    if (page === "shorts") return !!post.clipKey;
    if (page === "saved") return post.saved;
    if (page === "profile") return post.mine;
    return true;
  });
  const filteredPosts = pagePosts.filter((post) => {
    const matchesSearch = (post.author + " " + post.content)
      .toLowerCase()
      .includes(keyword);
    const matchesTopic =
      selectedTopic === "Tất cả" || post.topic === selectedTopic;
    return matchesSearch && matchesTopic && (!likedOnly || post.liked);
  });
  // filter đã tạo mảng mới nên sort không thay đổi state posts.
  if (page === "explore") filteredPosts.sort((a, b) => b.likes - a.likes);
  else if (!suggestions) filteredPosts.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

  return (
    <div className="site" data-bs-theme={dark ? "dark" : "light"}>
      <div className="shell">
        <Sidebar
          page={page}
          titles={titles}
          unread={unread}
          onReset={resetView}
        />
        <main className="page">
          <Header
            onCreate={page === "home" ? () => setShowForm(!showForm) : null}
            name={user.name}
            onLogout={onLogout}
            query={query}
            onSearch={setQuery}
            searchable={feedPage && !detail}
            dark={dark}
            onTheme={() => setDark(!dark)}
          />
          {page === "home" && !keyword && <TetBanner />}
          {storageError && (
            <p className="alert alert-warning" role="alert">
              Không thể lưu thay đổi. Hãy giảm dung lượng ảnh trước khi tải lại
              trang.
            </p>
          )}
          {page === "home" && (
            <section className="quick-write" aria-label="Tạo bài viết">
              <a href="#profile"><img className="avatar" src={import.meta.env.BASE_URL + "images/profile.svg"} alt={user.name} /></a>
              <button aria-expanded={showForm} onClick={() => setShowForm(!showForm)}>
                {showForm ? "Đóng biểu mẫu" : "Bạn đang nghĩ gì?"}
              </button>
              <div className="quick-media">
              <button aria-label="Thêm ảnh" title="Thêm ảnh" onClick={() => {
                flushSync(() => setShowForm(true));
                document.querySelector(".page > .composer input[type=file]")?.click();
              }}><i className="bi bi-image" aria-hidden="true" /><span>Ảnh</span></button>
              <button aria-label="Tạo video ngắn" title="Tạo video ngắn" onClick={() => setShowShort(true)}>
                <i className="bi bi-camera-video" aria-hidden="true" /><span>Video</span>
              </button>
              </div>
            </section>
          )}
          {showShort && <ShortComposer onPublish={publishShort} onClose={() => setShowShort(false)} />}
          {page === "profile" && (
            <section className="hero cover">
              <img
                className="avatar"
                src={import.meta.env.BASE_URL + "images/profile.svg"}
                alt=""
              />
              <div>
                <h1>{user.name}</h1>Ứng dụng Web · {pagePosts.length} bài viết
              </div>
            </section>
          )}
          {showForm && (
            <CreatePostForm name={user.name} onAddPost={handleAddPost} />
          )}
          {page === "home" && !keyword && <StoryStrip posts={posts} onCreate={() => setShowShort(true)} />}
          {page === "shorts" && (
            <section className="short-intro">
              <i className="bi bi-camera-reels-fill" />
              <div><strong>Video của bạn</strong><small>Tối đa 60 giây · Lưu trên thiết bị này</small></div>
              <button className="btn btn-primary" onClick={() => setShowShort(true)}>+ Tạo video</button>
            </section>
          )}
          {page === "settings" && (
            <section className="panel">
              <h2>Cài đặt</h2>
              <label className="form-switch">
                <input
                  className="form-check-input me-2"
                  type="checkbox"
                  checked={dark}
                  onChange={() => setDark(!dark)}
                />
                Giao diện tối
              </label>
              <p className="mt-3 mb-0 text-secondary">
                Bài mới được gửi đến JSONPlaceholder để thực hành. Bản lưu bài
                viết, ảnh, góp ý và hoạt động nằm trên trình duyệt này.
                Video ngắn và chú thích chỉ lưu trong trình duyệt, không gửi đến API.
              </p>
            </section>
          )}
          {page === "alerts" && (
            <section className="panel">
              <h2>Thông báo</h2>
              {alerts.length === 0 ? (
                <p>Chưa có hoạt động nào trên thiết bị này.</p>
              ) : (
                <button
                  className="link"
                  disabled={!unread}
                  onClick={() =>
                    setAlerts(alerts.map((item) => ({ ...item, read: true })))
                  }
                >
                  Đánh dấu tất cả đã đọc
                </button>
              )}
              {visibleAlerts.map((item) => (
                <a
                  className="notice"
                  key={item.time}
                  href={"#post-" + item.id}
                  onClick={() =>
                    setAlerts(
                      alerts.map((a) =>
                        a === item ? { ...a, read: true } : a,
                      ),
                    )
                  }
                >
                  <i
                    className={
                      item.read
                        ? "bi bi-check2"
                        : "bi bi-circle-fill text-primary"
                    }
                  />{" "}
                  {item.text}{" "}
                  <small>{new Date(item.time).toLocaleString("vi-VN")}</small>
                </a>
              ))}
              {alerts.length > alertLimit && (
                <button
                  className="btn btn-outline-primary rounded-pill w-100 mt-2"
                  aria-expanded={showAllAlerts}
                  onClick={() => setShowAllAlerts(!showAllAlerts)}
                >
                  {showAllAlerts
                    ? "Thu gọn"
                    : "Xem thêm (" + (alerts.length - alertLimit) + ")"}
                  <i
                    aria-hidden="true"
                    className={
                      showAllAlerts
                        ? "bi bi-chevron-up ms-2"
                        : "bi bi-chevron-down ms-2"
                    }
                  />
                </button>
              )}
            </section>
          )}
          {feedPage && (
            <>
              <div className={page === "home" ? "feed-heading home-heading" : "feed-heading"}>
                <h2>{detail ? "Bài viết" : titles[page]}</h2>
                {page === "home" && showFeed && <button className="mobile-filters" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
                  <i className="bi bi-sliders" /> {hasFilters ? "Đang lọc" : "Bộ lọc"}
                </button>}
                {detail ? (
                  <a href="#home">Về bảng tin</a>
                ) : (
                  <button
                    className="link"
                    aria-expanded={showFeed}
                    onClick={() => setShowFeed(!showFeed)}
                  >
                    <i aria-hidden="true" className={showFeed ? "bi bi-eye-slash me-2" : "bi bi-eye me-2"} />
                    {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
                  </button>
                )}
              </div>
              {showFeed && (
                <>
                  {suggestions && (
                    <section className="panel suggestions">
                      <strong><i className="bi bi-stars me-2" aria-hidden="true" />
                        {suggestions.neighbors ? "Gợi ý theo tương tác của bạn" : "Phổ biến trong lớp"}
                      </strong>
                      <p className="my-2">
                        {suggestions.neighbors
                          ? "Những người từng thích, lưu hoặc bình luận cùng bài với bạn cũng quan tâm đến các bài dưới đây."
                          : "Thử thích, bình luận hoặc lưu vài bài để nhận gợi ý riêng."}
                      </p>
                      <small>Dựa trên 10 hồ sơ giả lập và hoạt động của tài khoản này trên thiết bị.</small>
                      {rankingHistory && (
                        <button className="btn btn-primary btn-sm mt-3" onClick={() => setRankingHistory(null)}>
                          <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
                          Cập nhật gợi ý
                        </button>
                      )}
                    </section>
                  )}
                  {!detail && (
                    <div className={"filters" + (filtersOpen ? " is-open" : "")}>
                      <select
                        aria-label="Chủ đề"
                        id="topic-filter"
                        className="form-select form-select-sm"
                        style={{ maxWidth: "min(100%, 16rem)" }}
                        value={selectedTopic}
                        onChange={(e) => setSelectedTopic(e.target.value)}
                      >
                        <option value="Tất cả">Tất cả chủ đề</option>
                        {[
                          ...new Set([
                            ...topics,
                            ...posts.map((post) => post.topic),
                          ]),
                        ].map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                      <label>
                        <input
                          className="form-check-input me-2"
                          type="checkbox"
                          checked={likedOnly}
                          onChange={(e) => setLikedOnly(e.target.checked)}
                        />
                        Chỉ xem bài đã thích
                      </label>
                      {hasFilters && (
                        <button className="link" onClick={clearFilters}>
                          Xóa bộ lọc
                        </button>
                      )}
                      <small role="status">
                        {filteredPosts.length}/{pagePosts.length}{" "}
                        bài viết
                      </small>
                    </div>
                  )}
                  {loading && (
                    <div className="panel feed-loading" role="status">
                      <div className="d-flex align-items-center gap-2">
                        <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                        Đang tải bài viết từ API…
                      </div>
                      <div className="post-placeholder" aria-hidden="true">
                        <span className="placeholder-avatar" />
                        <span style={{ width: "42%" }} />
                        <span style={{ width: "26%" }} />
                        <span />
                        <span style={{ width: "72%" }} />
                      </div>
                    </div>
                  )}
                  {loadError && (
                    <div className="alert alert-warning" role="alert">
                      <i
                        className="bi bi-exclamation-triangle me-2"
                        aria-hidden="true"
                      />
                      {loadError} Đang dùng dữ liệu trên thiết bị.{" "}
                      <button
                        className="link"
                        onClick={() => setRetry((n) => n + 1)}
                      >
                        Thử lại
                      </button>
                    </div>
                  )}
                  {(!loading || filteredPosts.length > 0) && (
                    <NewsFeed
                      key={JSON.stringify([page, keyword, selectedTopic, likedOnly])}
                      reasons={suggestions?.reasons}
                      name={user.name}
                      posts={filteredPosts}
                      page={page}
                      hasFilters={hasFilters}
                      now={now}
                      onUpdate={updatePost}
                      onDelete={handleDelete}
                      onTag={(tag) => filterHome(tag, "Tất cả")}
                    />
                  )}
                </>
              )}
            </>
          )}
          <Footer prefix={prefix} />
        </main>
        <aside className="rail">
          <section className="panel">
            <h2>
              <i aria-hidden="true" className="bi bi-graph-up-arrow" /> Nổi bật
            </h2>
            {[...posts]
              .sort((a, b) => b.likes - a.likes)
              .slice(0, 3)
              .map((post) => (
                <a className="popular" key={post.id} href={"#post-" + post.id}>
                  <img className="avatar" src={post.avatar} alt="" />
                  <div>
                    <b>{post.author}</b>
                    <small>
                      {post.likes} lượt thích · {post.topic}
                    </small>
                  </div>
                </a>
              ))}
            <a href="#explore">Khám phá thêm →</a>
          </section>
          <section className="panel">
            <h2><i className="bi bi-tags-fill" aria-hidden="true" /> Chủ đề lớp học</h2>
            {topics.map((t) => (
              <button
                key={t}
                className="chip"
                data-topic={t}
                onClick={() => filterHome("", t)}
              >
                {t}
              </button>
            ))}
          </section>
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return findUser(sessionStorage.getItem("letters.session"));
    } catch {
      return false;
    }
  });

  function handleLogin(username) {
    try {
      sessionStorage.setItem("letters.session", username);
    } catch {
      // Nếu trình duyệt chặn lưu trữ, phiên chỉ tồn tại đến khi tải lại.
    }
    setUser(findUser(username));
  }

  function handleLogout() {
    try {
      sessionStorage.removeItem("letters.session");
    } catch {
      // Vẫn đóng bảng tin khi trình duyệt chặn lưu trữ.
    }
    location.hash = "home";
    window.scrollTo(0, 0);
    setUser(null);
  }

  if (!user) return <Login onLogin={handleLogin} />;
  return <SocialPage user={user} onLogout={handleLogout} />;
}
