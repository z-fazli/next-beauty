"use client"
import Image from "next/image";
import { useState } from "react";
import MobileSearch from "@/components/MobileSearch";
import MobileNavbar from "@/components/MobileNavbar";
import Categories from "@/components/Categories"
import crossIcon from "@/public/images/crossIcon.png";

const MobileMenu = ({closeMenu,isOpen}) => {
  const [menuNabar,setMenuNavbar]=useState(true)
  const [categoryMenu,setCategryMenu]=useState(false)
  const handleMenuNavbar=()=>{
    setMenuNavbar(true)
    setCategryMenu(false)
  }
  const handleCategoryMenu=()=>{
    setMenuNavbar(false)
    setCategryMenu(true)
  }
  return (
    <div className="lg:hidden overflow-y-auto  bg-mobileMenu w-80  fixed bottom-0 right-0 top-0  z-50 transition-all duration-300">
      {/* Mobile Menu Header */}
      <MobileSearch />
      {/* Mobile Menu Links */}
      <div className="flex justify-center items-center  w-full h-16 bg-gray-300  ">
        <button onClick={handleMenuNavbar} className=" text-gray-700 hover:text-gray-800 bg-btnLink1  text-sm  hover:text-base font-Vazir-Medium w-full h-full hover:border-b-3 border-btn 
          cursor-pointer">
          فهرست
        </button>
        <button   onClick={handleCategoryMenu} className=" text-gray-700 hover:text-gray-800 bg-header  text-sm hover:text-base  font-Vazir-Medium w-full h-full hover:border-b-3 border-btn  cursor-pointer">
          {" "}
          دسته بندی ها
        </button>
      </div>
      {/* Mobile Menu Body */}
      {menuNabar&&<MobileNavbar  closeMenu={closeMenu}/>}
      {categoryMenu&& <Categories  closeMenu={closeMenu}/>}

      {/* Mobile Menu Footer */}
      <div onClick={closeMenu}  className="flex items-center justify-center gap-2 mt-10 mx-auto text-gray-700 hover:text-gray-800  bg-btnLink1  text-base  hover:text-lg font-Vazir-Medium   w-1/2 h-12 rounded-lg cursor-pointer">
        <p className="text-md text-zinc-700 font-Vazir-Medium"> بستن</p>
          <Image
          src={crossIcon}
          alt="Close Menu"
          width={16}
          height={16}
        />
      </div>

       
   
    </div>
  );
};
export default MobileMenu;
