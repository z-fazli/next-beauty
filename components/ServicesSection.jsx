"use client";

import React from "react";
import {
  FaShippingFast,
  FaShieldAlt,
  FaHeadset,
  FaCreditCard,
} from "react-icons/fa";

const ServicesSection = () => {
  const services = [
    {
      id: 1,
      title: "ارسال سریع",
      description: "تحویل در کمتر از ۲۴ ساعت در سراسر کشور",
      icon: <FaShippingFast className="text-4xl text-btn" />,
    },
    {
      id: 2,
      title: "ضمانت اصالت کالا",
      description: "تمامی محصولات ۱۰۰٪ اورجینال و با گارانتی",
      icon: <FaShieldAlt className="text-4xl text-btn" />,
    },
    {
      id: 3,
      title: "پشتیبانی ۲۴/۷",
      description: "پاسخگویی به سوالات شما در تمام ساعات شبانه‌روز",
      icon: <FaHeadset className="text-4xl text-btn" />,
    },
    {
      id: 4,
      title: "پرداخت امن",
      description: "درگاه پرداخت معتبر با پروتکل امن SSL",
      icon: <FaCreditCard className="text-4xl text-btn" />,
    },
  ];

  return (
    <div className="container">
      <section className="py-10 rounded-2xl ">
        <div className="container mx-auto px-4">
          {/* عنوان اختیاری (اگر می‌خواهید هدر هم داشته باشد) */}
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 font-Vazir-Bold">
              چرا بیوتی شاپ؟
            </h2>
            <p className="text-gray-500 mt-2 font-Vazir-Medium">
              تعهد ما به کیفیت و رضایت شماست
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service) => (
              <div
                key={service.id}
                className="group flex flex-col items-center text-center p-6 rounded-2xl hover:bg-body  shadow shadow-btn border border-btnLink1 cursor-pointer transition-colors duration-300"
              >
                {/* آیکون */}
                <div className="mb-4 p-4 bg-btnLink1 group-hover:bg-white rounded-full shadow shadow-btn group-hover:shadow-lg transition-shadow duration-300 transform group-hover:scale-110">
                  {service.icon}
                </div>

                {/* عنوان */}
                <h3 className="text-lg  font-Vazir-Bold text-gray-800 mb-2 group-hover:text-btn transition-colors">
                  {service.title}
                </h3>

                {/* توضیحات */}
                <p className="text-gray-600 text-sm leading-relaxed font-Vazir-Medium ">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicesSection;
