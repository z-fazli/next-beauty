import { Link } from "react-router";
import cartIcon from "../Images/shopping-cart.png";
import arganoil from "../Images/arganoil.jpg";
import almondoil from "../Images/almondoil.jpg";
import crossIcon from "../Images/cross-30.png";

const ShoppingCart = () => {
  return (
    <>
      <div>
        {/* Shopping Curt Header */}
        <div className="w-full bg-btnLink1 py-10 text-3xl font-Vazir-Bold text-zinc-800 text-center mx-auto">
          سبد خرید
        </div>
        {/* Wrapper */}
        <div className="flex flex-col lg:flex-row justify-center lg:gap-20 p-5 mx-auto">
          {/* Product Wrapper */}
          <div className=" flex flex-col items-center justify-center ">
            {/* Product 1 */}
            <div className="product1 flex flex-col sm:flex-row bg-mobileMenu gap-3  p-2.5  my-2 rounded mx-auto">
              {/* Image & Title Wrapper */}
              <div className="imge flex flex-start items-center p-1  gap-4 ">
                {/* Image */}
                <img
                  src={almondoil}
                  alt="Product Image"
                  className="size-18 rounded-2xl"
                />
                {/* Title */}
                <p className="font-Vazir-Medium text-zinc-800  sm:pl-10 whitespace-pre-wrap w-35">
                  کرم روغن بادام
                </p>
                  {/* Price */}
                <div className="flex sm:hidden justify-center items-center text-zinc-800  gap-1 font-Vazir-Medium  ">
                  <p className="">۴۵۰۰۰</p>
                  <p className="">تومان</p>
                </div>
             
              </div>
              {/* Price Wrapper */}
              <div className="flex flex-start items-center justify-between sm:justify-center p-2">
                {/* Price */}
                <div className="hidden sm:flex justify-center items-center text-zinc-800  gap-1 font-Vazir-Medium  ">
                  <p className="">۴۵۰۰۰</p>
                  <p className="">تومان</p>
                </div>
                {/* Quantity */}
                <div className="flex items-center justify-center border border-btn rounded text-zinc-800  sm:mx-2 ">
                  <span className=" p-2 rounded-full">+</span>
                  <span className="border-r border-r-btnLink1 border-l border-l-btnLink1 p-2 ">
                    ۱
                  </span>
                  <span className=" p-2 ">-</span>
                </div>
                {/* Total Price */}
                <div className=" flex justify-center items-center text-zinc-800 gap-1 font-Vazir-Medium  sm:ml-10 ">
                  <p className="">۹۰۰۰۰</p>
                  <p className="">تومان</p>
                </div>
                {/* Cross Icon */}
                <div className=" size-7  bg-btnLink1 rounded-full flex items-center justify-center ">
                  <img src={crossIcon} alt=" Cross Icon" className="size-4" />
                </div>
              </div>
            </div>
            {/* Product 2 */}
               <div className="product2 flex flex-col sm:flex-row bg-mobileMenu gap-3  p-2.5  my-2 rounded mx-auto">
              {/* Image & Title Wrapper */}
              <div className="imge flex flex-start items-center p-1  gap-4">
                {/* Image */}
                <img
                  src={arganoil}
                  alt="Product Image"
                  className="size-18 rounded-2xl"
                />
                {/* Title */}
                <p className="font-Vazir-Medium text-zinc-800  sm:pl-10 whitespace-pre-wrap w-35 ">
                  روغن آرگان
                </p>
                  {/* Price */}
                <div className="flex sm:hidden justify-center items-center text-zinc-800  gap-1 font-Vazir-Medium  ">
                  <p className="">۷۸۰۰۰</p>
                  <p className="">تومان</p>
                </div>
             
              </div>
              {/* Price Wrapper */}
              <div className="flex flex-start items-center justify-between sm:justify-center p-2">
                {/* Price */}
                <div className="hidden sm:flex justify-center items-center text-zinc-800  gap-1 font-Vazir-Medium  ">
                  <p className="">۷۸۰۰۰</p>
                  <p className="">تومان</p>
                </div>
                {/* Quantity */}
                <div className="flex items-center justify-center border border-btn rounded text-zinc-800  sm:mx-2 ">
                  <span className=" p-2 rounded-full">+</span>
                  <span className="border-r border-r-btnLink1 border-l border-l-btnLink1 p-2 ">
                    ۱
                  </span>
                  <span className=" p-2 ">-</span>
                </div>
                {/* Total Price */}
                <div className=" flex justify-center items-center text-zinc-800 gap-1 font-Vazir-Medium ml-10 ">
                  <p className="">۹۰۰۰۰</p>
                  <p className="">تومان</p>
                </div>
                {/* Cross Icon */}
                <div className=" size-7  bg-btnLink1 rounded-full flex items-center justify-center ">
                  <img src={crossIcon} alt=" Cross Icon" className="size-4" />
                </div>
              </div>
            </div>
         
            {/* Return To Shop Button */}
            <Link
              to="/shop"
              className=" border-2 border-btn text-btn   flex items-center justify-center rounded w-50 h-12 font-Vazir-Medium  my-10 mx-auto lg:mt-7"
            >
              بازگشت به فروشگاه
            </Link>
          </div>
          {/* Payment Box */}
          <div className="payment  bg-btnLink1 p-5 rounded flex flex-col justify-center  mb-10 gap-y-5 w-80 sm:w-100  mx-auto lg:mx-1">
            <div className="flex justify-between items-center gap-10 mt-3">
              <p className="text-zinc-800 font-Vazir-Medium">قیمت کالاها</p>
              <div className=" flex justify-center items-center text-zinc-800  gap-1 font-Vazir-Medium mr-10">
                <p className="">۹۰۰۰۰</p>
                <p className="">تومان</p>
              </div>
            </div>
            <div className="flex justify-between items-center sm:gap-10 mt-2 mb-4">
              <div className=" flex justify-center items-center   gap-1  ">
                <p className="text-zinc-800 font-Vazir-Medium">هزینه ارسال</p>
                <p className="font-Vazir-Thin text-zinc-600">(پست پیشتاز)</p>
              </div>
              <div className=" flex justify-center items-center text-zinc-800  gap-1 font-Vazir-Medium ">
                <p className="">۲۰۰۰۰</p>
                <p className="">تومان</p>
              </div>
            </div>
            <div className="border-t border-btn flex justify-between items-center pt-6 ">
              <p className="text-zinc-800 font-Vazir-Medium">
                قیمت کل سبد خرید
              </p>
              <div className=" flex justify-center items-center text-zinc-800  gap-1 font-Vazir-Medium mr-10">
                <p className="">۹۲۰۰۰</p>
                <p className="">تومان</p>
              </div>
            </div>
            {/* Payment Prosses */}
            <Link
              to="#"
              className="  bg-btn text-white flex items-center justify-center rounded w-50 h-12 font-Vazir-Medium mx-auto  mt-8"
            >
              ادامه فرایند خرید
            </Link>
          </div>
        </div>

        {/* Empty Shopping Curt Body */}
        <div className="hidden">
          <div className="flex flex-col items-center my-5">
            <img src={cartIcon} alt="" className="size-30  text-gray-400" />
            <p className="text-xl text-zinc-800 font-Vazir-Medium my-5">
              سبد خرید شما خالی است.
            </p>

            {/* Return Button */}
            <Link
              to="/shop"
              className=" bg-btn text-white text-sm flex items-center justify-center rounded-full w-38 h-10 font-Vazir-Medium"
            >
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
export default ShoppingCart;
