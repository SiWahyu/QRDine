import { useQuery } from "@tanstack/react-query";
import { getRestaurant } from "../services/restaurant.service";
import { getTableToken } from "@/lib/table-token";

export const useRestaurant = () => {
  return useQuery({
    queryKey: ["restaurant", getTableToken()],
    queryFn: getRestaurant,
  });
};
