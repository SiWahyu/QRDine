import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

import { formatCurrency } from "@/utils/formatCurrency";
import { imageUrl } from "@/utils/imageUrl";

const MenuCard = ({ menu, onAddToCart }) => {
  const isAvailable = menu.is_available !== false;

  return (
    <Card
      className={`overflow-hidden transition-shadow border shadow-none border-neutral-200 hover:shadow-sm ${
        !isAvailable ? "opacity-80" : ""
      }`}
    >
      <CardHeader className="relative px-3">
        <img
          draggable="false"
          className={`object-cover w-full rounded-lg h-36 ${
            !isAvailable ? "opacity-40 grayscale" : ""
          }`}
          src={imageUrl(menu.image)}
          alt={menu.name}
        />
        {!isAvailable && (
          <span className="absolute px-2 py-1 text-xs font-semibold text-white bg-neutral-700 rounded-md top-6 right-6">
            Habis
          </span>
        )}
      </CardHeader>
      <CardContent>
        <div
          className={`font-semibold line-clamp-2 ${
            isAvailable ? "text-text" : "text-neutral-400"
          }`}
        >
          {menu.name}
        </div>
        <div className="mt-2 font-semibold text-customer-accent">
          {formatCurrency(menu.price)}
        </div>
      </CardContent>
      <CardFooter className="-mt-2 bg-white border-t-0">
        <button
          onClick={() => onAddToCart(menu)}
          disabled={!isAvailable}
          className={`w-full py-2 transition-colors border rounded-lg ${
            isAvailable
              ? "border-customer-primary text-text hover:bg-customer-primary hover:text-white active:bg-customer-primarya active:text-white active:bg-customer-primary"
              : "cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400"
          }`}
        >
          {isAvailable ? "+ Tambah" : "Habis"}
        </button>
      </CardFooter>
    </Card>
  );
};

export default MenuCard;
