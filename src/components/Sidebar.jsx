const icons = {
  home: "house-door",
  shorts: "collection-play",
  foryou: "stars",
  explore: "compass",
  saved: "bookmark",
  profile: "person",
  alerts: "bell",
  settings: "gear",
};
export default function Sidebar({ page, titles, unread, onReset }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#home" onClick={onReset}>
        <img src={import.meta.env.BASE_URL + "images/letters-logo.svg"} alt="" /> C-Letters
      </a>
      <nav aria-label="Điều hướng">
        {Object.keys(titles).map((key) => (
          <a
            key={key}
            href={"#" + key}
            aria-label={titles[key]}
            title={titles[key]}
            aria-current={page === key ? "page" : undefined}
            onClick={onReset}
          >
            <i aria-hidden="true" className={"bi bi-" + icons[key]} />
            <span>{titles[key]}</span>
            {key === "alerts" && unread > 0 && <b>{unread}</b>}
          </a>
        ))}
      </nav>
    </aside>
  );
}
