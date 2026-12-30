export const token = import.meta.env.VITE_MAPBOX_TOKEN?.trim();
export const campus = [106.6344994, 10.7750496];

export async function mapboxRequest(path, params, signal) {
  if (!token?.startsWith("pk.")) throw new Error("Thiếu cấu hình Mapbox.");
  const query = new URLSearchParams({ ...params, language: "vi", access_token: token });
  const response = await fetch("https://api.mapbox.com/" + path + "?" + query, { signal });
  if (!response.ok) throw new Error("Mapbox không phản hồi.");
  return response.json();
}

export async function lookupAddress(lng, lat) {
  // ITC campus and the adjacent teaching building.
  if (Math.hypot((lng - campus[0]) * 109000, (lat - campus[1]) * 111000) < 45) {
    return "ITC · 12 Trịnh Đình Thảo, phường Tân Phú, TP.HCM";
  }
  try {
    const data = await mapboxRequest("search/geocode/v6/reverse", {
      longitude: lng, latitude: lat,
    }, AbortSignal.timeout(12000));
    return data.features?.[0]?.properties?.full_address || "";
  } catch {
    return "";
  }
}
