import type { DesignMeta } from "@/library/collection";
import cover from "./cover.webp";

export default {
  order: 4,
  title: "Ролик",
  text: "Полминуты о том, как сайт для напитков появляется из одной строки: запрос, макет, фото, публикация. Лучше со звуком.",
  kind: "Видео",
  tags: ["33 секунды", "14 сцен", "Под бит"],
  cover,
  color: "#f4f3f0",
  ink: "#dc121a",
  intro: true,
} satisfies DesignMeta;
