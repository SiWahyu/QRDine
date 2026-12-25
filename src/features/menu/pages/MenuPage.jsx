import HeroInfoSection from "../components/HeroInfoSection";
import HeaderSection from "../components/HeaderSection";
import PageLayout from "../../../layouts/PageLayout";
import BannerSection from "../components/BannerSection";
import MenuSection from "../components/MenuSection";
import {
  useAddItem,
  useCartNotice,
  useCartQuantity,
  useCartTotalPrice,
  useClearCartNotice,
} from "../../cart/hooks/useCart";
import { useMenus } from "../hooks/useMenus";
import { useCategories } from "../hooks/useCategories";
import MenuSectionSkeleton from "../components/MenuSectionSkeleton";
import CartFooter from "../components/CartFooter";
import { useCurrentTable } from "../../table/hooks/useCurrentTable";
import { useRestaurant } from "../../restaurant/hooks/useRestaurant";

const MenuPage = () => {
  const addItem = useAddItem();
  const notice = useCartNotice();
  const clearNotice = useClearCartNotice();
  const totalCartItem = useCartQuantity();
  const totalCartPrice = useCartTotalPrice();

  const handleAddToCart = (menu) => {
    if (menu.is_available === false) return;

    addItem(menu);
  };

  const { data: menus, isLoading: loadingMenus } = useMenus();
  const { data: categories, isLoading: loadingCategories } = useCategories();

  const table = useCurrentTable();

  const { data: restaurant } = useRestaurant();

  return (
    <PageLayout>
      <PageLayout.Header>
        <HeaderSection />
      </PageLayout.Header>
      <BannerSection />
      <PageLayout.Container>
        {notice && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 p-3 mb-3 text-sm text-red-700 border border-red-200 rounded-lg bg-red-50"
          >
            <p>{notice}</p>
            <button
              type="button"
              onClick={clearNotice}
              className="shrink-0 font-semibold underline"
            >
              Tutup
            </button>
          </div>
        )}
        <HeroInfoSection name={restaurant?.name} tableNumber={table.number} />
        {loadingCategories || loadingMenus ? (
          <MenuSectionSkeleton />
        ) : (
          <MenuSection
            menus={menus}
            categories={categories}
            onAddToCart={handleAddToCart}
          />
        )}
      </PageLayout.Container>
      {totalCartItem > 0 && (
        <CartFooter totalCartItem={totalCartItem} subtotal={totalCartPrice} />
      )}
    </PageLayout>
  );
};

export default MenuPage;
