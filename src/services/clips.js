// Chỉ mã tệp nằm trong bài viết. Video không gửi đến JSONPlaceholder.
export function clipFile(action, key, file) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("letters-clips", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("clips");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(
        "clips",
        action === "get" ? "readonly" : "readwrite",
      );
      const store = tx.objectStore("clips");
      const request =
        action === "put" ? store.put(file, key) : store[action](key);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}
