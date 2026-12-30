// Bản thực hành chỉ lưu tài khoản trên trình duyệt hiện tại.
const demo = { username: "minhchi", name: "Trần Văn Minh Chí" };
export const demoUsername = demo.username;

export function findUser(username) {
  if (!username) return null;
  if (username === demo.username) return demo;
  return JSON.parse(localStorage.getItem("letters.user." + username));
}

// Mỗi tài khoản có salt riêng. Không lưu mật khẩu người dùng nhập.
async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new Uint8Array(salt),
      iterations: 600000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

export async function register(username, name, password) {
  if (findUser(username)) return false;
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await passwordHash(password, salt);
  if (findUser(username)) return false;
  localStorage.setItem(
    "letters.user." + username,
    JSON.stringify({ username, name, salt, hash }),
  );
  return true;
}

export async function verifyLogin(username, password) {
  const user = findUser(username);
  if (!user) return false;
  if (username === demo.username) return password === "demo123";
  return user.hash === (await passwordHash(password, user.salt));
}
