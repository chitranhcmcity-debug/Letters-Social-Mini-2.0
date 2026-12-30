import { useEffect, useRef, useState } from "react";

const token = import.meta.env.VITE_MAPBOX_TOKEN?.trim();
// ITC, 12 Trịnh Đình Thảo. Mapbox uses longitude first.
const campus = [106.6344994, 10.7750496];

export default function CampusMap({ place, query, point, onPick }) {
  const container = useRef(null);
  const active = useRef(null);
  const latest = useRef(point);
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
        map.once("load", () => clearTimeout(timer));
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

  if (fallback && onPick) return <small role="status">Không tải được Mapbox. Bạn vẫn có thể dùng vị trí hiện tại.</small>;
  if (fallback) return (
    <iframe className="w-100 d-block border-0 rounded-3" height="280"
      title={"Bản đồ – " + place} loading="lazy" allowFullScreen
      src={"https://maps.google.com/maps?hl=vi&output=embed&q=" + query} />
  );
  return <div ref={container} className="rounded-3 bg-light"
    style={{ height: 280, colorScheme: "light", color: "#222" }} aria-label={"Bản đồ – " + place} />;
}
