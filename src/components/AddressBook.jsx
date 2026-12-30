import { useEffect, useRef, useState } from "react";
import { campus, mapboxRequest } from "../services/address";
import CampusMap from "./CampusMap";

const school = {
  id: "itc",
  name: "Trường Cao đẳng Công nghệ Thông tin TP.HCM (ITC)",
  address: "12 Trịnh Đình Thảo, phường Tân Phú, TP.HCM",
  point: campus,
};

function readBook(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data)) return data.filter(item => item?.id && item.point?.length === 2);
  } catch {
    // Storage can be disabled in private browsing.
  }
  return [];
}

function toPlace({ properties, geometry }) {
  return {
    id: properties.mapbox_id,
    point: geometry.coordinates,
    name: properties.name,
    address: properties.full_address || properties.place_formatted || "",
  };
}

export default function AddressBook({ storageKey }) {
  const [saved, setSaved] = useState(() => readBook(storageKey));
  const [selected, setSelected] = useState(() => saved[0] ?? school);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(null);
  useEffect(() => () => pending.current?.abort(), []);
  const pinned = saved.some(item => item.id === selected.id);

  function select(item) {
    setSelected(item);
    setResults([]);
    setQuery("");
    setNotice("");
  }

  async function search(event) {
    event.preventDefault();
    const q = query.trim();
    if (q.length < 2 || busy) return;
    setBusy(true);
    setResults([]);
    setNotice("Đang tìm địa chỉ…");
    const controller = new AbortController();
    pending.current = controller;
    try {
      const data = await mapboxRequest("search/geocode/v6/forward", {
        q, limit: 5, proximity: campus.join(","), autocomplete: false,
      }, AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]));
      const items = data.features.map(toPlace);
      if (/\bitc\b|12 trịnh đình thảo/i.test(q)) items.unshift(school);
      setResults(items);
      setNotice(items.length ? "" : "Không tìm thấy. Hãy thêm tên quận hoặc thành phố.");
    } catch {
      setNotice("Không tìm được địa chỉ trên Mapbox. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleSave() {
    if (busy) return;
    setBusy(true);
    setNotice("");
    let item = selected;
    try {
      if (!pinned && item.id !== school.id) {
        // Only permanent geocoding results may be persisted.
        const controller = new AbortController();
        pending.current = controller;
        const data = await mapboxRequest("search/geocode/v6/forward", {
          q: item.id, permanent: true, autocomplete: false, limit: 1,
        }, AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]));
        if (data.features[0]?.properties.mapbox_id !== item.id) throw new Error();
        item = toPlace(data.features[0]);
      }
      const next = pinned ? saved.filter(entry => entry.id !== item.id) : [item, ...saved];
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSaved(next);
      setSelected(item);
      setNotice(pinned ? "Đã bỏ ghim." : "Đã lưu địa chỉ trên thiết bị này.");
    } catch (error) {
      setNotice(error instanceof DOMException
        ? "Không thể lưu. Hãy kiểm tra kết nối và bộ nhớ trình duyệt."
        : "Không lưu được địa chỉ. Hãy kiểm tra quyền lưu địa chỉ của Mapbox.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel py-3 mb-3 text-start" aria-label="Bản đồ">
      <fieldset disabled={busy}>
        <form role="search" aria-label="Tìm trên bản đồ" className="input-group" onSubmit={search}>
          <input className="form-control" type="search" value={query} maxLength={200}
            placeholder="Nhập số nhà, tên đường, thành phố…" aria-label="Tìm địa chỉ"
            onChange={e => { setQuery(e.target.value); setResults([]); setNotice(""); }} />
          <button className="btn btn-primary" disabled={query.trim().length < 2}>
            <i className="bi bi-search me-1" aria-hidden="true" /> Tìm
          </button>
        </form>
        <div role="status" className="mt-1">{notice}</div>
        {results.length > 0 && <div className="list-group my-2">
          {results.map(item => (
            <button type="button" className="btn list-group-item list-group-item-action text-start"
              key={item.id} onClick={() => select(item)}>{item.address || item.name}</button>
          ))}
        </div>}
        <div className="d-flex gap-2 align-items-center my-2">
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => select(school)}>ITC</button>
          {saved.length > 0 && <select className="form-select form-select-sm" style={{ minWidth: 0 }}
            aria-label="Địa chỉ đã lưu" value="" onChange={e => select(saved.find(item => item.id === e.target.value))}>
            <option disabled value="">Địa chỉ đã lưu ({saved.length})</option>
            {saved.map(item => <option key={item.id} value={item.id}>{item.address || item.name}</option>)}
          </select>}
        </div>
        <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-2">
          <div style={{ flex: "1 1 210px" }}>
            <strong><i className="bi bi-geo-alt-fill text-danger me-1" aria-hidden="true" />{selected.name}</strong>
            <div>{selected.address}</div>
          </div>
          <button type="button" className="btn btn-sm btn-outline-primary" aria-pressed={pinned} onClick={toggleSave}>
            <i className={pinned ? "bi bi-bookmark-fill" : "bi bi-bookmark"} aria-hidden="true" />
            {pinned ? " Bỏ ghim" : " Ghim và lưu"}
          </button>
        </div>
      </fieldset>
      <CampusMap key={selected.id} place={selected.name} point={selected.point} />
    </section>
  );
}
