const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "http://localhost:4000";
const API_BASE = import.meta.env.VITE_API_BASE_URL || `${API_ORIGIN}/api`;
const RESOURCE_BASE =
  import.meta.env.VITE_RESOURCE_BASE_URL || `${API_BASE}/resources`;

function withBase(base, path) {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${base}${path}`;
}

function parseJsonSafe(response) {
  return response.json().catch(() => ({}));
}

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function withAbsoluteUploads(item) {
  if (!item || typeof item !== "object") return item;
  const output = { ...item };
  if (typeof output.photo_url === "string" && output.photo_url.startsWith("/")) {
    output.photo_url = `${API_ORIGIN}${output.photo_url}`;
  }
  if (
    typeof output.animal_photo_url === "string" &&
    output.animal_photo_url.startsWith("/")
  ) {
    output.animal_photo_url = `${API_ORIGIN}${output.animal_photo_url}`;
  }
  return output;
}

async function request(path, options = {}) {
  const token = localStorage.getItem("strayhaven_token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(withBase(API_BASE, path), {
    ...options,
    headers,
  });

  const data = await parseJsonSafe(response);

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

async function requestResource(path, options = {}) {
  const token = localStorage.getItem("strayhaven_token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(withBase(RESOURCE_BASE, path), {
    ...options,
    headers,
  });

  const data = await parseJsonSafe(response);

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

async function requestResourceForm(path, formData, options = {}) {
  const token = localStorage.getItem("strayhaven_token");

  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(withBase(RESOURCE_BASE, path), {
    ...options,
    headers,
    body: formData,
  });

  const data = await parseJsonSafe(response);

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const api = {
  // 🔹 Auth
  health: () => request("/health"),
  requestMe: () => request("/auth/me"),
  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  signup: (payload) =>
    request("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // 🐾 Animals
  getAnimals: (params = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null
      )
    );
    const qs = new URLSearchParams(cleaned);
    const queryString = qs.toString();

    return requestResource(queryString ? `/animals?${queryString}` : "/animals").then(
      (rows) => normalizeList(rows).map(withAbsoluteUploads),
    );
  },

  createAnimal: (formData) => requestResourceForm("/animals", formData, { method: "POST" }),

  // 🏠 Shelters
  getShelters: () => requestResource("/shelters").then(normalizeList),

  // 🚑 Rescues
  getRescues: (params = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null
      )
    );
    const qs = new URLSearchParams(cleaned);
    const queryString = qs.toString();

    return requestResource(queryString ? `/rescues?${queryString}` : "/rescues").then(
      (rows) => normalizeList(rows).map(withAbsoluteUploads),
    );
  },

  createRescue: (formData) =>
    requestResourceForm("/rescues", formData, { method: "POST" }),

  updateRescueStatus: (id, payload) =>
    requestResource(`/rescues/${id}/report-status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // ❤️ Adoptions
  getAdoptions: () =>
    requestResource("/adoptions").then((rows) => normalizeList(rows).map(withAbsoluteUploads)),

  createAdoption: (payload) =>
    requestResource("/adoptions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateAdoptionStatus: (id, payload) =>
    requestResource(`/adoptions/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // 💰 Donations
  getDonations: () => requestResource("/donations").then(normalizeList),

  createDonation: (payload) =>
    requestResource("/donations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // 🧑‍⚕️ Vets
  getVets: (params = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null
      )
    );
    const qs = new URLSearchParams(cleaned);
    const queryString = qs.toString();

    return requestResource(queryString ? `/vets?${queryString}` : "/vets").then(
      normalizeList,
    );
  },

  createVet: (formData) => requestResourceForm("/vets", formData, { method: "POST" }),
};