import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

const apiClient = axios.create({ baseURL: API_BASE_URL });

apiClient.interceptors.request.use((config) => {
  const access = localStorage.getItem("groot_access");
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    if (response?.status !== 401 || config._retried) {
      throw error;
    }
    const refresh = localStorage.getItem("groot_refresh");
    if (!refresh) {
      throw error;
    }

    config._retried = true;
    refreshPromise =
      refreshPromise ||
      axios
        .post(`${API_BASE_URL}/auth/refresh/`, { refresh })
        .finally(() => {
          refreshPromise = null;
        });

    const { data } = await refreshPromise;
    localStorage.setItem("groot_access", data.access);
    config.headers.Authorization = `Bearer ${data.access}`;
    return apiClient(config);
  }
);

export default apiClient;
