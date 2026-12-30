import { useEffect, useRef, useState } from "react";
import { mapboxRequest } from "../services/address";

export default function Directions({ engine: { map, gl }, destination }) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(null);
  const [mode, setMode] = useState("driving");
  const [route, setRoute] = useState(null);
  const [message, setMessage] = useState("");
  const gps = useRef(0);

  useEffect(() => {
    if (!open) return;
    function select(event) {
      gps.current++;
      setStart(event.lngLat.wrap().toArray());
    }
    map.on("click", select);
    return () => {
      gps.current++;
      map.off("click", select);
    };
  }, [map, open]);

  useEffect(() => {
    if (!start) return;
    const controller = new AbortController();
    const marker = new gl.Marker({ color: "#14785e" }).setLngLat(start).addTo(map);
    setRoute(null);
    setMessage("Đang tìm đường…");
    async function calculate() {
      try {
        const data = await mapboxRequest(
          "directions/v5/mapbox/" + mode + "/" + start.join(",") + ";" + destination.join(","),
          { steps: true, geometries: "geojson", overview: "full" }, controller.signal,
        );
        if (controller.signal.aborted) return;
        const result = data.routes?.[0];
        if (!result) return setMessage("Không tìm được tuyến. Hãy chọn điểm đi khác.");
        map.addSource("trip", { type: "geojson", data: result.geometry });
        map.addLayer({
          id: "trip", source: "trip", type: "line",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": "#2055d6", "line-width": 5 },
        });
        const bounds = new gl.LngLatBounds(start, destination);
        for (const coord of result.geometry.coordinates) bounds.extend(coord);
        map.fitBounds(bounds, { padding: 55, maxZoom: 17, duration: 500 });
        setRoute(result);
        setMessage("");
      } catch {
        if (!controller.signal.aborted) setMessage("Không tải được tuyến Mapbox. Hãy chọn lại điểm đi.");
      }
    }
    calculate();
    return () => {
      controller.abort();
      marker.remove();
      if (!map.getStyle()) return;
      if (map.getLayer("trip")) map.removeLayer("trip");
      if (map.getSource("trip")) map.removeSource("trip");
    };
  }, [start, destination, mode, map, gl]);

  function locate() {
    if (!navigator.geolocation) return setMessage("Hãy chọn điểm đi trên bản đồ.");
    const id = ++gps.current;
    setStart(null);
    setRoute(null);
    setMessage("Đang xác định vị trí…");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (id === gps.current) setStart([coords.longitude, coords.latitude]);
    }, () => {
      if (id === gps.current) setMessage("Không lấy được GPS. Chạm bản đồ để chọn điểm đi.");
    }, { timeout: 12000, enableHighAccuracy: true });
  }

  function toggle() {
    if (open) {
      gps.current++;
      setStart(null);
      setRoute(null);
      setMessage("");
      map.flyTo({ center: destination, zoom: 16 });
    }
    setOpen(!open);
  }

  return (
    <div className="mb-2 text-start">
      <div className="d-flex flex-wrap gap-2">
        <button type="button" className="btn btn-sm btn-outline-primary" aria-expanded={open} onClick={toggle}>
          <i className="bi bi-sign-turn-right me-1" aria-hidden="true" />
          {open ? "Đóng chỉ đường" : "Chỉ đường"}
        </button>
        {open && <>
          <button type="button" className="btn btn-sm btn-primary" onClick={locate}>Dùng vị trí của tôi</button>
          <select className="form-select form-select-sm w-auto" aria-label="Phương tiện"
            value={mode} onChange={event => setMode(event.target.value)}>
            <option value="driving">Ô tô</option>
            <option value="walking">Đi bộ</option>
            <option value="cycling">Xe đạp</option>
          </select>
        </>}
      </div>
      {open && <>
        <small className="d-block mt-2">Chạm vào bản đồ để chọn điểm đi hoặc dùng GPS. Mapbox sẽ nhận tọa độ để tính tuyến.</small>
        <div role="status">{message}</div>
        {route && <details className="mt-2">
          <summary className="fw-semibold">
            {(route.distance / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} km ·
            {" "}{Math.max(1, Math.round(route.duration / 60))} phút · Xem từng chặng
          </summary>
          <ol className="overflow-auto mt-2" style={{ maxHeight: 160 }}>
            {route.legs[0].steps.map((step, i) => <li key={i}>{step.maneuver.instruction}</li>)}
          </ol>
        </details>}
      </>}
    </div>
  );
}
