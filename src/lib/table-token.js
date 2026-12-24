import useCartStore from "../features/cart/store/cart.store";
import { useOrderStore } from "../features/order/store/orderStore";
import { useTableStore } from "../features/table/store/useTableStore";
import { useRestaurantStatusStore } from "./restaurant-status";

const TOKEN_KEY = "table-token";

export const getTableToken = () => sessionStorage.getItem(TOKEN_KEY);

export const setTableToken = (token) => {
  if (!token) return;

  const previousToken = getTableToken();

  if (previousToken !== token) {
    clearTableSession();
  }

  useRestaurantStatusStore.getState().setInactive(false);

  sessionStorage.setItem(TOKEN_KEY, token);
};

export const clearTableToken = () => {
  sessionStorage.removeItem(TOKEN_KEY);
};

export const clearTableSession = () => {
  clearTableToken();
  useTableStore.getState().clearTable();
  useOrderStore.getState().clearOrder();
  useCartStore.getState().clearCart();
};

export const captureTableTokenFromUrl = () => {
  const url = new URL(window.location.href);

  const queryToken = url.searchParams.get("token");

  const pathMatch = url.pathname.match(/^\/table\/([^/]+)/);
  const pathToken = pathMatch ? decodeURIComponent(pathMatch[1]) : null;

  const token = queryToken || pathToken;

  if (token) {
    setTableToken(token);
  }

  return token;
};
