import React, { useEffect, useState } from "react";
import { BsQuote } from "react-icons/bs";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import "swiper/css";
import "swiper/css/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";

const HomeReview = () => {
  const [review, setReview] = useState([]);

  // 🌈 Monochrome gradients for each card matching gray, white, and black
  const gradients = [
    "from-blue-700 to-blue-900",
    "from-green-800 to-green-900",
    "from-purple-600 to-purple-900",
    "from-pink-600 to-pink-900",
    "from-orange-600 to-orange-900",
    "from-red-600 to-red-900",
  ];

  const avatarColors = [
    "bg-blue-100 text-blue-800",
    "bg-green-100 text-green-800",
    "bg-purple-100 text-purple-800",
    "bg-pink-100 text-pink-800",
    "bg-orange-100 text-orange-800",
    "bg-red-100 text-red-800",
  ];
  
  const borderColors = [
    "border-blue-800",
    "border-green-800",
    "border-purple-800",
    "border-pink-800",
    "border-orange-800",
    "border-red-800",
  ];

  // ⭐ Half star render function
  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-1 my-2 ps-2">
        {[1, 2, 3, 4, 5].map((star) => {
          if (rating >= star) {
            return <FaStar key={star} className="text-yellow-400" />;
          } else if (rating >= star - 0.5) {
            return <FaStarHalfAlt key={star} className="text-yellow-400" />;
          } else {
            return <FaRegStar key={star} className="text-gray-300" />;
          }
        })}
        <span className="text-sm text-gray-500 ml-2">{rating}/5</span>
      </div>
    );
  };

  // fetch reviews
  useEffect(() => {
    const fetchReviews = async () => {
      const res = await fetch("/api/review");
      const data = await res.json();
      setReview(data.data || []);
    };
    fetchReviews();
  }, []);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-2xl me-auto my-5">
        <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
          Client Feedback
        </h2>
        <p className="text-gray-500 text-sm mt-3 leading-relaxed">
          what our clients have to say about their experience with us.
        </p>
      </div>
      {
        review.length > 0 ? (
          <Swiper
            modules={[Navigation, Autoplay]}
            spaceBetween={10}
            navigation
            speed={2000}
            loop={review.length > 3}
            autoplay={{ delay: 3500, disableOnInteraction: false }}
            breakpoints={{
              0: { slidesPerView: 1 },
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="carSwiper"
          >
            {review.map((item, index) => (
              <SwiperSlide key={item._id} className="p-4">
                <div
                  className={`bg-white shadow-xl transition duration-300 rounded-2xl p-6 h-full flex flex-col justify-between m-3  border-2 ${borderColors[index % borderColors.length]}`}
                >
                  {/* 🌈 Dynamic Quote icon */}
                  <div
                    className={`bg-gradient-to-r ${gradients[index % gradients.length]
                      } w-16 h-16 flex items-center justify-center rounded-full shadow-md absolute end-4 top-4`}
                  >
                    <BsQuote className="text-white text-4xl" />
                  </div>

                  {/* User */}
                  <div className="flex items-center gap-3 mt-4">
                    <div
                      className={`w-12 h-12 rounded-full ${avatarColors[index % avatarColors.length]
                        } flex items-center justify-center font-bold text-lg`}
                    >
                      {item.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-lg font-semibold">
                      <p>{item.name}</p>
                      <p className="text-xs text-gray-500">Google Review</p>
                    </div>
                  </div>

                  {/* Review */}
                  <p className="text-gray-600 mt-4 leading-relaxed text-sm ps-2">
                    "{item.description}"
                  </p>

                  {/* Stars */}
                  {renderStars(item.star)}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div className="container mx-auto px-4 py-3">
            <p className="text-gray-500 font-medium">No reviews available.</p>
          </div>
        )
      }
    </div>
  );
};

export default HomeReview;
