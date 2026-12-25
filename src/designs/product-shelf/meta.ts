import type { DesignMeta } from "@/library/collection";
import cover from "./cover.webp";

export default {
  order: 3,
  title: "Product Shelf",
  text: "Магазин, где товары стоят на полках, как в витрине. Нажмите на баночку: она выйдет на страницу товара, и её можно крутить рукой.",
  kind: "Магазин",
  tags: ["Карточка товара", "Корзина", "Вращение товара"],
  cover,
  color: "#e7c3bb",
  ink: "#5a2f29",
} satisfies DesignMeta;
