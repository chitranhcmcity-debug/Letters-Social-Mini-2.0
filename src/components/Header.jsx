export default function Header({
  name,
  onCreate,
  query,
  onSearch,
  searchable,
  dark,
  onTheme,
  onLogout,
}) {
  return (
    <header className="topbar">
      <div className="mobile-brand">
        <a href="#home">Letters</a>
        {onCreate && <button onClick={onCreate} aria-label="Tạo bài viết"><i className="bi bi-plus-square" /></button>}
        {searchable && <button aria-label="Tìm kiếm" onClick={e => {
          e.currentTarget.closest("header").querySelector("input").focus();
        }}><i className="bi bi-search" /></button>}
      </div>
      {searchable && (
        <label className="search">
          <i aria-hidden="true" className="bi bi-search" />
          <input
            type="search"
            aria-label="Tìm kiếm bài viết"
            placeholder="Tìm bài viết, tác giả, #hashtag"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
          />
        </label>
      )}
      <button
        className="ms-auto"
        aria-label="Giao diện tối"
        aria-pressed={dark}
        onClick={onTheme}
      >
        <i
          aria-hidden="true"
          className={dark ? "bi bi-sun" : "bi bi-moon-stars"}
        />
      </button>
      <a href="#profile">
        <strong className="text-truncate" style={{ maxWidth: "160px" }}>
          {name}
        </strong>
        <img
          className="avatar"
          src={import.meta.env.BASE_URL + "images/profile.svg"}
          alt={"Ảnh đại diện " + name}
        />
      </a>
      <button
        className="logout"
        onClick={onLogout}
        aria-label="Đăng xuất"
        title="Đăng xuất"
      >
        <i className="bi bi-box-arrow-right" aria-hidden="true" />
        <span>Đăng xuất</span>
      </button>
    </header>
  );
}
