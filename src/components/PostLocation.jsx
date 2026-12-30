import { useEffect, useCallback, useRef, useState } from "react";
import CampusMap from "./CampusMap";

import { lookupAddress } from "../services/address";

function useAddress(point) {
  const [result, setResult] = useState(null);
  const [lng, lat] = point ?? [];
  useEffect(() => {
    if (lng == null || lat == null) return;
    let active = true;
    const timer = setTimeout(async () => {
      const address = await lookupAddress(lng, lat);
      if (active) setResult({ lng, lat, address });
    }, 450);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [lng, lat]);
  if (!point) return "";
  return result?.lng === lng && result.lat === lat ? result.address : "Đang tìm địa chỉ…";
}

function Attribution() {
  return <small className="d-block"><a href="https://www.openstreetmap.org/copyright" target="_blank"
    rel="noopener noreferrer">© OpenStreetMap</a> · Photon</small>;
}

function coordinates([lng, lat]) {
  return lat.toFixed(5) + ", " + lng.toFixed(5);
}

export function LocationPicker({ point, setPoint, label, setLabel, locating, setLocating, sending }) {
  const address = useAddress(point);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(0);

  const pick = useCallback((coords) => {
    setError("");
    setPoint(coords);
  }, [setPoint]);

  function cancel() {
    request.current++;
    setLocating(false);
    setError("");
  }

  function locate() {
    if (!navigator.geolocation || !window.isSecureContext) {
      setError("Cần HTTPS hoặc localhost để định vị. Bạn có thể chọn điểm trên bản đồ.");
      return;
    }
    const id = ++request.current;
    setError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id !== request.current) return;
        setPoint([coords.longitude, coords.latitude]);
        setLocating(false);
      },
      (err) => {
        if (id !== request.current) return;
        setLocating(false);
        setError(err.code === 1 ? "Bạn chưa cấp quyền vị trí. Hãy chọn điểm trên bản đồ."
          : "Chưa xác định được vị trí. Hãy thử lại hoặc chọn trên bản đồ.");
      },
      { timeout: 12000, enableHighAccuracy: true },
    );
  }

  return (
    <div className="mt-3">
      <div className="d-flex gap-2 flex-wrap align-items-center">
        <button type="button" className="btn btn-sm btn-outline-primary" aria-expanded={open}
          onClick={() => { cancel(); setOpen(!open); }}>
          <i className="bi bi-geo-alt-fill me-1" aria-hidden="true" />
          {open ? "Đóng bản đồ" : point ? "Đổi vị trí" : "Ghim vị trí"}
        </button>
        {point && <>
          <small className="text-break">{address || coordinates(point)}</small>
          <button type="button" className="btn btn-sm btn-outline-danger"
            onClick={() => { cancel(); setPoint(null); setLabel(""); }}>Gỡ vị trí</button>
        </>}
      </div>
      {open && <div className="mt-2 d-grid gap-2">
        <small>Chạm vào bản đồ để ghim. Tọa độ ghim được gửi đến Photon để tìm địa chỉ gần nhất.</small>
        <button type="button" className="btn btn-sm btn-outline-secondary"
          onClick={locating ? cancel : locate}>
          <i className="bi bi-crosshair me-1" aria-hidden="true" />
          {locating ? "Đang định vị… Bấm để hủy" : "Dùng vị trí hiện tại"}
        </button>
        {error && !point && <small role="alert" className="text-danger">{error}</small>}
        {error && point && <small role="alert" className="text-danger">{error} Ghim cũ vẫn được giữ.</small>}
        <div inert={locating || sending ? true : undefined}>
          <CampusMap place="Chọn vị trí bài viết" point={point} onPick={pick} />
        </div>
        {point && <>
          <small role="status">{coordinates(point)} <Attribution /></small>
          <input className="form-control" aria-label="Tên địa điểm" maxLength={80}
            placeholder="Tên địa điểm (không bắt buộc)" value={label}
            onChange={event => setLabel(event.target.value)} />
        </>}
      </div>}
    </div>
  );
}

export function PostLocation({ location: { point, label } }) {
  const address = useAddress(point);
  const [open, setOpen] = useState(false);
  const coords = coordinates(point);
  const title = [label, address].filter(Boolean).join(' · ') || coords;
  return (
    <div className="my-1">
      <button type="button" className="link d-flex align-items-center gap-1 mw-100"
        style={{ fontSize: "13px", minHeight: 28, fontWeight: 500 }}
        title={title} aria-expanded={open}
        onClick={() => setOpen(!open)}>
        <i className="bi bi-geo-alt-fill text-danger" aria-hidden="true" />
        <span className={open ? "text-break text-start" : "text-truncate"}>{title}</span>
        <span className="text-nowrap">· {open ? "Ẩn bản đồ" : "Xem bản đồ"}</span>
      </button>
      {address && <div style={{ fontSize: "12px" }}><Attribution /></div>}
      {open && <div className="mt-2">
        <CampusMap point={point} place={title} query={encodeURIComponent(coords)} />
        <a href={"https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(coords)}
          target="_blank" rel="noopener noreferrer">Chỉ đường · {coords}</a>
      </div>}
    </div>
  );
}
