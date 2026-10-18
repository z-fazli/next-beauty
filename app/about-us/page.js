"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import aboutImage from "@/public/images/aboutUs-img.jpg";

const AboutUs = () => {
  return (
    <>
      <div className="w-full bg-btnLink1 py-10">
        <h1 className="text-5xl font-Vazir-Bold text-zinc-800 text-center">
          درباره ما
        </h1>
      </div>

      <div className="flex flex-col lg:flex-row  gap-10 py-10 px-5 lg:px-40 lg:my-10 items-center mx-auto">
        {/* تصویر */}

        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="w-full lg:w-[40%]"
        >
          <Image
            src={aboutImage}
            alt="About Us"
             className="w-full rounded-2xl shadow shadow-btnLink1 hover:scale-105 transition-all duration-500"
          />
        </motion.div>

        {/* متن */}

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="w-full lg:w-[60%] text-gray-800"
        >
          <h2 className="font-Vazir-Bold text-3xl text-center lg:text-right pr-5">
            معرفی شاپ بیوتی
          </h2>

          <p className="font-Vazir-Medium text-base lg:max-w-xl mt-7 pr-5 leading-10">
            لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با
            استفاده از طراحان گرافیک است چاپگرها و متون بلکه روزنامه و مجله در
            ستون و سطرآنچنان که لازم است و برای شرایط فعلی تکنولوژی مورد نیاز و
            کاربردهای متنوع با هدف بهبود ابزارهای کاربردی می باشد لورم ایپسوم
            متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان
            گرافیک است چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که
            لازم است و برای شرایط فعلی تکنولوژی مورد نیاز و کاربردهای نوع با هدف
            بهبود ابزارهای کاربردی می باشد.
          </p>
        </motion.div>
      </div>
    </>
  );
};

export default AboutUs;
