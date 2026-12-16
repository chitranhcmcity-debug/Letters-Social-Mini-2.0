export default function Header({query,onSearch}) {
 return <header><div className="topbar d-flex align-items-center gap-3"><input className="form-control search" aria-label="Tìm kiếm bài viết" placeholder="⌕  Tìm kiếm bài viết, người dùng..." value={query} onChange={e=>onSearch(e.target.value)}/><span className="ms-auto fw-semibold profile">Trần Văn Minh Chí</span></div><div className="hero text-center text-white rounded-4"><h1>Letters Social Mini</h1><p className="mb-0">Bảng tin lớp Ứng dụng Web</p></div></header>;
}
