import { AlertTriangle } from "lucide-react";

const RestaurantInactive = () => {
  return (
    <div className="flex min-h-svh items-center justify-center bg-customer-background px-6">
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="size-9" />
        </div>

        <h1 className="mt-6 text-lg font-semibold text-text">
          Restoran sedang tidak aktif
        </h1>

        <p className="mt-2 text-sm text-text-muted">
          Restoran sedang tidak aktif. Silakan hubungi pihak restoran.
        </p>
      </div>
    </div>
  );
};

export default RestaurantInactive;
