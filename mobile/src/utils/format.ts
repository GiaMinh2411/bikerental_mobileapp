export function formatVND(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) return "0 đ";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  })
    .format(amount)
    .replace("₫", "đ");
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    const day = pad(d.getDate());
    const month = pad(d.getMonth() + 1);
    const year = d.getFullYear();
    return `${hours}:${minutes} ${day}/${month}/${year}`;
  } catch {
    return "—";
  }
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  } catch {
    return "—";
  }
}

export function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "—";
  }
}

export function getImageUrl(
  path: string | null | undefined,
  thumbnail = false
): string {
  if (!path) {
    return "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=400&q=70";
  }
  let finalPath = path;
  if (
    thumbnail &&
    finalPath.endsWith(".webp") &&
    !finalPath.endsWith("-thumb.webp")
  ) {
    finalPath = finalPath.replace(/\.webp$/, "-thumb.webp");
  }
  if (finalPath.startsWith("http://") || finalPath.startsWith("https://")) {
    return finalPath;
  }
  const baseUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanPath = finalPath.startsWith("/") ? finalPath : `/${finalPath}`;
  return `${cleanBase}${cleanPath}`;
}

