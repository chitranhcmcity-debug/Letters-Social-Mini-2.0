import { useState } from "react";
import { demoUsername, register, verifyLogin } from "../accounts";
import TetBanner from "./TetBanner";

export default function Login({ onLogin }) {
  const [signUp, setSignUp] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  function switchMode() {
    setSignUp(!signUp);
    setPassword("");
    setConfirm("");
    setError("");
    setNotice("");
    setVisible(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setNotice("");
    setError("");
    const account = username.trim().toLowerCase();
    const displayName = name.trim().replace(/\s+/g, " ");
    if (signUp) {
      if (displayName.length < 2 || /[<>]/.test(displayName))
        return setError("Nhập họ tên từ 2 ký tự, không dùng dấu < hoặc >.");
      if (!/^[a-z0-9_]{3,24}$/.test(account))
        return setError(
          "Tên đăng nhập cần 3–24 ký tự gồm chữ cái không dấu, số hoặc dấu gạch dưới.",
        );
      if (password.trim().length < 8)
        return setError("Mật khẩu cần ít nhất 8 ký tự.");
      if (password !== confirm) return setError("Mật khẩu xác nhận chưa khớp.");
    }
    setBusy(true);
    try {
      if (signUp) {
        const created = await register(account, displayName, password);
        if (!created) return setError("Tên đăng nhập này đã được sử dụng.");
        switchMode();
        setUsername(account);
        setNotice("Đăng ký thành công! Nhập mật khẩu để đăng nhập.");
      } else if (await verifyLogin(account, password)) {
        onLogin(account);
      } else {
        setError("Tên đăng nhập hoặc mật khẩu chưa đúng.");
      }
    } catch {
      setError(
        "Không thể xử lý tài khoản. Hãy dùng HTTPS hoặc localhost và cho phép trình duyệt lưu dữ liệu.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="site login-page">
      <section className="login-card">
        <TetBanner login />
        <form onSubmit={handleSubmit} onChange={() => setError("")}>
          <h2>{signUp ? "Tạo tài khoản" : "Đăng nhập"}</h2>
          <fieldset disabled={busy}>
            {signUp && (
              <>
                <label htmlFor="name">Họ và tên</label>
                <input
                  id="name"
                  className="form-control"
                  autoComplete="name"
                  required
                  maxLength={40}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </>
            )}
            <label htmlFor="username">Tên đăng nhập</label>
            <input
              id="username"
              className="form-control"
              autoComplete="username"
              autoCapitalize="none"
              required
              maxLength={24}
              placeholder={signUp ? "3–24 ký tự, ví dụ minh_anh" : ""}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <label htmlFor="password">Mật khẩu</label>
            <div className="input-group">
              <input
                id="password"
                className="form-control"
                autoComplete={signUp ? "new-password" : "current-password"}
                required
                type={visible ? "text" : "password"}
                placeholder={signUp ? "Ít nhất 8 ký tự" : ""}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            {signUp && (
              <>
                <label htmlFor="confirm">Xác nhận mật khẩu</label>
                <input
                  id="confirm"
                  className="form-control"
                  type={visible ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </>
            )}
            {error && (
              <p role="alert" className="text-danger mt-2 mb-0">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="text-success mt-2 mb-0">
                {notice}
              </p>
            )}
            <button className="btn btn-primary w-100 mt-4" type="submit">
              {busy ? "Đang xử lý…" : signUp ? "Đăng ký" : "Đăng nhập"}
            </button>
            {!signUp && (
              <button
                type="button"
                className="btn btn-outline-primary w-100 mt-2"
                onClick={() => onLogin(demoUsername)}
              >
                <i className="bi bi-lightning-charge-fill me-1" aria-hidden="true" />
                Đăng nhập nhanh (tài khoản mẫu)
              </button>
            )}
            <div className="text-center mt-3">
              {signUp ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
              <button type="button" className="link" onClick={switchMode}>
                {signUp ? "Đăng nhập" : "Đăng ký"}
              </button>
            </div>
          </fieldset>
          <div className="demo-info">
            {!signUp && (
              <>
                Tài khoản mẫu <strong>{demoUsername}</strong> · Mật khẩu{" "}
                <strong>demo123</strong>
              </>
            )}
            <small>
              Bản thực hành chỉ lưu tài khoản và dữ liệu trên trình duyệt này.
              Hãy dùng mật khẩu thử nghiệm.
            </small>
          </div>
        </form>
      </section>
    </main>
  );
}
