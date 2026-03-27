import axios from "axios";
import { useLoadingStore } from "../store/loadingStore";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

let isRefreshing = false;

type QueueItem = {
  resolve: (token: string) => void;
  reject: (err: any) => void;
};

let failedQueue: QueueItem[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token as string);
  });

  failedQueue = [];
};

// ================= PARSE JWT =================
const parseJwt = (token: string): any => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

// ================= REQUEST INTERCEPTOR =================
API.interceptors.request.use(async (config) => {
  useLoadingStore.getState().setLoading(true);

  let token = localStorage.getItem("accessToken");

  if (token) {
    const decoded = parseJwt(token);

    const isExpired = !decoded?.exp || decoded.exp * 1000 < Date.now() + 5000;

    // 🔥 refresh trước khi request nếu hết hạn
    if (isExpired) {
      if (!isRefreshing) {
        isRefreshing = true;

        try {
          const res = await axios.post(
            "http://localhost:5000/api/auth/refresh_token",
            {},
            { withCredentials: true }
          );

          token = res.data.accessToken;

          localStorage.setItem("accessToken", token || "");

          processQueue(null, token);
        } catch (err) {
          processQueue(err, null);
          localStorage.removeItem("accessToken");
          return Promise.reject(err);
        } finally {
          isRefreshing = false;
        }
      } else {
        token = await new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        });
      }
    }

    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ================= RESPONSE INTERCEPTOR =================
API.interceptors.response.use(
  (response) => {
    useLoadingStore.getState().setLoading(false);
    return response;
  },

  async (error) => {
    const originalRequest = error.config;

    if (originalRequest?.url?.includes("/auth/login")) {
      useLoadingStore.getState().setLoading(false);
      return Promise.reject(error);
    }

    // fallback nếu request vẫn fail
    if (
      (error.response?.status === 401 ||
        error.response?.status === 403) &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const res = await axios.post(
          "http://localhost:5000/api/auth/refresh_token",
          {},
          { withCredentials: true }
        );

        const newAccessToken = res.data.accessToken;

        localStorage.setItem("accessToken", newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return API(originalRequest);
      } catch (err) {
        localStorage.removeItem("accessToken");
        return Promise.reject(err);
      } finally {
        useLoadingStore.getState().setLoading(false);
      }
    }

    useLoadingStore.getState().setLoading(false);
    return Promise.reject(error);
  }
);

export default API;