import "swiper/css";
import "swiper/css/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import { Brands } from "../api/brands";
import { motion } from "framer-motion";

const fadeInUp = {
    hidden: { opacity: 0, y: 65 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export const BrandsSwiper = () => {
    return (
        <div>
            <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={fadeInUp}
          className="py-8"
        >
          <div className="container mx-auto px-4 text-center mb-4">
            <span className="inline-flex text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#364f85] bg-blue-50 border border-blue-100 px-4 py-2 rounded-full mb-4">
              Our Business Activities
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-gray-900">
             Diverse Businesses, <span className="text-[#364f85]">One Trusted Group</span>
            </h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto text-sm">
             From stationery and office supplies to contracting, real estate, and air conditioning, Al Malik Group continues to expand its diverse business activities across the UAE.
            </p>
          </div>
          <Swiper
            modules={[Navigation, Autoplay]}
            spaceBetween={24}
            navigation
            speed={2500}
            loop={true}
            allowTouchMove={true}
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            breakpoints={{
              0: { slidesPerView: 2 },
              640: { slidesPerView: 4 },
              1024: { slidesPerView: 6},
            }}
            className="carSwiper px-1"
          >
            {Brands.map((brand) => (
              <SwiperSlide key={brand._id}>
                <div className="p-4 rounded-xl transition bg-white shadow-md hover:shadow-lg my-4 duration-300 block">
                  <img
                    src={brand.image || "/placeholder.png"}
                    alt="brand"
                    className="rounded-lg w-auto mx-auto h-20"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>
        </div>
    );
};