import { useEffect, useRef, useState } from "react";

import { token, campus } from "../services/address";
import Directions from "./Directions";

export default function CampusMap({ place, point, onPick }) {
  const container = useRef(null);
  const active = useRef(null);
  const latest = useRef(point);
  const [ready, setReady] = useState(null);
  const [fallback, setFallback] = useState(!token?.startsWith("pk."));

  useEffect(() => {
    latest.current = point;
    if (!active.current) return;
    const { map, marker } = active.current;
    if (!point) return void marker.remove();
    marker.setLngLat(point).addTo(map);
    if (!map.getBounds()?.contains(point)) map.jumpTo({ center: point });
  }, [point]);

  useEffect(() => {
    if (fallback) return;
    const node = container.current;
    let disposed = false;
    let map;
    let timer;
    const fail = () => {
      if (!disposed) setFallback(true);
    };
    async function load() {
      timer = setTimeout(fail, 20000);
      try {
        const [{ default: gl }] = await Promise.all([
          import("mapbox-gl"),
          import("mapbox-gl/dist/mapbox-gl.css"),
        ]);
        if (disposed) return;
        map = new gl.Map({
          container: node,
          accessToken: token,
          style: "mapbox://styles/mapbox/streets-v12",
          center: latest.current ?? campus,
          zoom: 16,
          cooperativeGestures: true,
        });
        map.on("error", ({ error }) => {
          if ([401, 403].includes(error?.status)) fail();
        });
        map.once("load", () => {
          clearTimeout(timer);
          if (!disposed) setReady({ map, gl });
        });
        map.addControl(new gl.NavigationControl());
        map.addControl(new gl.FullscreenControl());
        const marker = new gl.Marker({ color: "#b51c29" });
        active.current = { map, marker };
        if (onPick) {
          map.getCanvas().style.cursor = "crosshair";
          map.on("click", ({ lngLat }) => onPick(lngLat.wrap().toArray()));
        } else {
          marker.setPopup(new gl.Popup({ offset: 28 }).setText(place));
        }
        if (latest.current || !onPick) marker.setLngLat(latest.current ?? campus).addTo(map);
      } catch {
        fail();
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || disposed) return;
      observer.disconnect();
      load();
    }, { rootMargin: "250px" });
    observer.observe(node);
    return () => {
      disposed = true;
      active.current = null;
      observer.disconnect();
      clearTimeout(timer);
      map?.remove();
    };
  }, [fallback, place, onPick]);

  if (fallback) return (
    <div role="alert" className="small py-2">
      Không tải được Mapbox. {onPick && "Bạn vẫn có thể dùng GPS."}
      {token?.startsWith("pk.") && <button type="button" className="btn btn-sm btn-outline-primary ms-2"
        onClick={() => { setReady(null); setFallback(false); }}>Thử lại</button>}
    </div>
  );
  return (
    <>
      {!onPick && ready && <Directions engine={ready} destination={point ?? campus} />}
      <div ref={container} className="rounded-3 bg-light"
        style={{ height: 300, colorScheme: "light", color: "#222" }} aria-label={"Bản đồ – " + place} />
    </>
  );
}
