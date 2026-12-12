const icons = {
  map: '<path d="M3 7l9-4 9 4 8-4v22l-8 4-9-4-9 4z" fill="#ffd48a"/><path d="M12 4v21l9 4V7" fill="#e79261"/><path d="M7 19q2-9 7-4t10-2" fill="none" stroke="#8c3c51" stroke-dasharray="2 4"/><circle cx="25" cy="11" r="3" fill="#ff7855"/>',
  sound:
    '<path d="M3 11h5l8-7v24l-8-7H3Z" fill="#ffdc92"/><path d="M21 11q5 5 0 10m4-15q10 10 0 20" fill="none"/>',
  muted: '<path d="M3 11h5l8-7v24l-8-7H3Z" fill="#ffdc92"/><path d="M21 12l8 8m0-8-8 8"/>',
  hint: '<path d="M12 24C12 19 7 19 7 13a9 9 0 0 1 18 0c0 6-5 6-5 11Z" fill="#ffbc35"/><path d="M11 13q0-4 4-5m-3 19h8m-6 3h4M3 6 1 4m2 12-2 1M29 6l2-2m-2 12 2 1M16 1v1" fill="none"/><path d="M16 23v-6l-3-3m3 3 3-3" stroke="#fff7cd"/>',
  album:
    '<rect x="5" y="3" width="23" height="26" rx="4" fill="#f28a94"/><path d="M5 26q0-3 4-3h19v6H9q-4 0-4-3" fill="#fff0c4"/><path d="M9 4v18" stroke="#ab505f"/><g fill="#fff4d1" stroke="none"><circle cx="14" cy="12" r="1.55"/><circle cx="17" cy="9" r="1.55"/><circle cx="21" cy="9" r="1.55"/><circle cx="24" cy="12" r="1.55"/><path d="M15 16q4-7 8 0c2 5-2 2-4 2s-6 3-4-2"/></g>',
  close: '<path d="M8 8l16 16M8 24 24 8" stroke-width="4"/>',
}
export const icon = (key) =>
  `<svg viewBox="0 0 32 32" aria-hidden="true" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`
