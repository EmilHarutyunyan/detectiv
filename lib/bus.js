// Связь между страницами (React) и 3D-сценой.
export const emit = (type, detail) => window.dispatchEvent(new CustomEvent(`case:${type}`, { detail }));
export const on = (type, fn) => {
  const h = (e) => fn(e.detail);
  window.addEventListener(`case:${type}`, h);
  return () => window.removeEventListener(`case:${type}`, h);
};
