import axios from "axios";
import { ApiError, isRestaurantInactiveError } from "./api-error";
import { clearTableSession, getTableToken } from "./table-token";
import { useRestaurantStatusStore } from "./restaurant-status";

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_HOST}:${import.meta.env.VITE_API_PORT}/api`,
});

const withTableToken = (url) => {
  const token = getTableToken();

  if (!token) {
    throw new ApiError(
      "QR tidak valid. Silakan scan ulang QR di meja Anda.",
      404,
    );
  }

  return `/t/${token}${url}`;
};

export const customerApi = {
  get: (url, config) => api.get(withTableToken(url), config),
  post: (url, data, config) => api.post(withTableToken(url), data, config),
  patch: (url, data, config) => api.patch(withTableToken(url), data, config),
};

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 500;
      const responseData = error.response?.data;
      const message = responseData?.message ?? "Something went wrong.";
      const code = responseData?.code ?? null;

      const inactiveError = new ApiError(message, status, code);
      if (isRestaurantInactiveError(inactiveError)) {
        useRestaurantStatusStore.getState().setInactive(true);

        throw new ApiError(
          "Restoran sedang tidak aktif",
          403,
          "restaurant_inactive",
          responseData?.errors ?? null,
        );
      }

      const url = error.config?.url ?? "";
      const isTokenScoped = /^\/t\/[^/]+\//.test(url);
      const isOrderScoped =
        /^\/t\/[^/]+\/(orders\/[^/?]+|payments\/[^/?]+)/.test(url);

      if (status === 404 && isTokenScoped && !isOrderScoped) {
        clearTableSession();
      }

      throw new ApiError(
        message,
        status,
        code,
        responseData?.errors ?? null,
      );
    }

    throw error;
  },
);
