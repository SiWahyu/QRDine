export class ApiError extends Error {
  constructor(message, status, code = null, errors = null) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export const isRestaurantInactiveError = (error) => {
  if (error?.status !== 403) return false;

  if (
    error?.code === "restaurant_inactive" ||
    error?.code === "subscription_expired"
  ) {
    return true;
  }

  return (
    !error?.code &&
    typeof error?.message === "string" &&
    error.message.toLowerCase().includes("restoran sedang tidak aktif")
  );
};
