const KEYS = {
  profile: "arb_profile",
  analysis: "arb_analysis",
  resume: "arb_resume",
};

export function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadData(key, fallback = null) {
  const raw = localStorage.getItem(key);
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export { KEYS };
