import "./page.css";
import { StoneHouseScrollHero } from "./stone-house-scroll-hero";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Albert+Sans:wght@300..600&family=Instrument+Serif:ital@0;1&display=swap";

export default function StoneHouse() {
  return (
    <>
      <link rel="stylesheet" href={FONTS} />
      <StoneHouseScrollHero />
    </>
  );
}
