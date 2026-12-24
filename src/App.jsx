import { RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import router from "./routers";
import { useRestaurantStatusStore } from "./lib/restaurant-status";
import RestaurantInactive from "./features/restaurant/components/RestaurantInactive";
import { isRestaurantInactiveError } from "./lib/api-error";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (error?.status === 404 || isRestaurantInactiveError(error)) {
          return false;
        }

        return failureCount < 3;
      },
    },
  },
});

const App = () => {
  const isInactive = useRestaurantStatusStore((state) => state.isInactive);

  if (isInactive) {
    return <RestaurantInactive />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

export default App;
