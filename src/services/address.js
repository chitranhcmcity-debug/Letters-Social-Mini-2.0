const cache = new Map();

export function formatAddress(p) {
  if (!p) return "";
  if (p.osm_type === "W" && p.osm_id === 773650297) {
    return "ITC · 12 Trịnh Đình Thảo, phường Tân Phú, TP.HCM";
  }
  const street = [p.housenumber, p.street].filter(Boolean).join(" ");
  const parts = [street || p.name, p.district || p.locality, p.city, p.state];
  return [...new Set(parts.filter(Boolean))].join(", ");
}

export function lookupAddress(lng, lat) {
  const key = new URLSearchParams({ lon: lng.toFixed(5), lat: lat.toFixed(5), limit: 1 }).toString();
  if (!cache.has(key)) {
    const result = fetch("https://photon.komoot.io/reverse?" + key, {
      signal: AbortSignal.timeout(12000),
      referrerPolicy: "no-referrer",
    }).then(async response => {
      if (!response.ok) return "";
      const data = await response.json();
      return formatAddress(data.features?.[0]?.properties);
    }).catch(() => "").then(address => {
      if (!address) cache.delete(key);
      return address;
    });
    cache.set(key, result);
  }
  return cache.get(key);
}
