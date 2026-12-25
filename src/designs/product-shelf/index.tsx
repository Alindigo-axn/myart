import { ProductShelf } from "./product-shelf";

export default function ProductShelfPage() {
  return (
    <div className="tw">
      <ProductShelf>
        <p className="fixed bottom-4 left-5 z-10 m-0 text-[13px] text-[#6e6e73]">
          by{" "}
          <a
            href="https://aakashmehra.com/ref/productshelf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1d1d1f] underline-offset-4 hover:underline"
          >
            aakashmehra.com
          </a>
        </p>
      </ProductShelf>
    </div>
  );
}
