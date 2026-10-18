import heartIcon from "../Images/heart.png";
import compareIcon from "../Images/compare.png";
import searchIcon from "../Images/search.png";
import HoverIcon from "./HoverIcon";

export default function ProductBox({ image, price, title }) {
  return (
    <>
      <div className="boxWrapper relative group bg-mobileMenu w-55 h-100 shadow-xl shadow-header flex flex-col items-center rounded  cursor-pointer my-10 mx-auto">
        {/* Product Image */}
        <img
          src={image}
          alt="Product Image"
          className=" w-53 h-50 p-1.5 mb-3 rounded-xl"
        />
        {/* Product Title */}
        <h5 className="text-zinc-600 font-Vazir-Bold text-lg">{title}</h5>
        {/* Product Price */}
        <div className=" flex justify-center items-center text-zinc-800  mt-12 mb-5 gap-1 font-Vazir-Medium ">
          <p className="">{price}</p>
          <p className="">تومان</p>
        </div>
        {/* Add To Curt Btn */}
        <button
          type="submit"
          className=" border border-btn text-btn text-sm flex items-center justify-center rounded-full w-35 h-10 font-Vazir-Medium  p-3 cursor-pointer "
        >
          افزودن به سبد خرید
        </button>
        {/* Hover Icons */}
        <div className=" absolute  top-5 left-5   bg-mobileMenu text-white text-xs font-Vazir-Thin rounded invisible group-hover:visible  opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap">
          {" "}
          <div className=" icons flex flex-col items-center justify-center gap-1">
            <HoverIcon image={heartIcon} label="افزودن به علاقه مندی " />
            <HoverIcon image={compareIcon} label="افزودن به لیست مقایسه" />
            <HoverIcon image={searchIcon} label="مشاهده محصول" />
          </div>
        </div>
      </div>
    </>
  );
}
