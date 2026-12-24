// Bản "một tệp HTML" (mở bằng nhấp đúp, file://) không đọc được tệp ngoài bằng fetch/XHR, nên mọi tài nguyên được nhúng sẵn
// trong window.__EMBED (đường dẫn → base64). embed() trả về địa chỉ blob: cho đường dẫn đó; ngoài chế độ này trả lại nguyên đường dẫn.
const cache = new Map();
export const isEmbedded = () => typeof window !== 'undefined' && !!window.__EMBED;
export function embed(url) {
  const E = typeof window !== 'undefined' && window.__EMBED;
  if (!E) return url;
  const key = String(url).replace(/^\.\//, '').replace(/^\//, '');
  if (cache.has(key)) return cache.get(key);
  const b64 = E[key]; if (!b64) return url;
  const bin = atob(b64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const ext = key.split('.').pop();
  const type = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', mp3: 'audio/mpeg', json: 'application/json' }[ext] || 'application/octet-stream';
  const blobUrl = URL.createObjectURL(new Blob([u], { type }));
  cache.set(key, blobUrl); return blobUrl;
}
