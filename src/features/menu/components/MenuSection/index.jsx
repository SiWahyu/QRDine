import { useEffect, useRef, useState } from "react";
import CategoryTabs from "./CategoryTabs";
import MenuList from "./MenuList";

const MenuSection = ({ menus, categories, onAddToCart }) => {
  const visibleCategories = categories.filter(
    (category) =>
      category.is_active !== false &&
      menus.some((menu) => menu.category_id === category.id),
  );

  const [categoryActive, setCategoryActive] = useState(
    visibleCategories[0]?.slug,
  );

  const sectionRefs = useRef({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleSection) {
          setCategoryActive(visibleSection.target.dataset.category);
        }
      },
      {
        rootMargin: "-30% 0px -50% 0px",
      },
    );

    Object.values(sectionRefs.current).forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  if (visibleCategories.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-text-muted">
        Belum ada menu tersedia.
      </div>
    );
  }

  return (
    <>
      <CategoryTabs
        categories={visibleCategories}
        sectionRefs={sectionRefs}
        categoryActive={categoryActive}
        setCategoryActive={setCategoryActive}
      />
      <div className="pb-[25vh]">
        <MenuList
          menus={menus}
          categories={visibleCategories}
          sectionRefs={sectionRefs}
          categoryActive={categoryActive}
          onAddToCart={onAddToCart}
        />
      </div>
    </>
  );
};

export default MenuSection;
