import { useState } from "react";

// Tài khoản công khai chỉ dùng cho bài thực hành.
export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (username.trim() !== "minhchi" || password !== "demo123") {
      setError("Tên đăng nhập hoặc mật khẩu chưa đúng.");
      return;
    }
    onLogin();
  }

  return (
    <main className="site login-page">
      <section className="login-card">
        <div className="hero">
          <img
            className="avatar"
            src={import.meta.env.BASE_URL + "images/logo.png"}
            alt=""
          />
          <div>
            <small>LỚP ỨNG DỤNG WEB</small>
            <h1>Letters Social Mini</h1>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <h2>Đăng nhập</h2>
          <label htmlFor="username">Tên đăng nhập</label>
          <input
            id="username"
            className="form-control"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError("");
            }}
          />
          <label htmlFor="password">Mật khẩu</label>
          <div className="input-group">
            <input
              id="password"
              className="form-control"
              autoComplete="current-password"
              required
              type={visible ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              onClick={() => setVisible(!visible)}
            >
              <i
                aria-hidden="true"
                className={visible ? "bi bi-eye-slash" : "bi bi-eye"}
              />
            </button>
          </div>
          {error && (
            <p role="alert" className="text-danger mt-2">
              {error}
            </p>
          )}
          <button className="btn btn-primary w-100 mt-4" type="submit">
            Đăng nhập
          </button>
          <div className="demo-info">
            Tài khoản mẫu <strong>minhchi</strong> · Mật khẩu{" "}
            <strong>demo123</strong>
            <small>
              Đăng nhập mô phỏng trên trình duyệt. Chỉ dùng thông tin mẫu ở
              trên.
            </small>
          </div>
        </form>
      </section>
    </main>
  );
}
