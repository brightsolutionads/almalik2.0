import Marquee from "react-fast-marquee";

export const HeaderMarquee = () => {
  const items = [
    { icon: "✏️", text: "Premium Stationery & Office Supplies" },
    { icon: "🚚", text: "Fast & Reliable Delivery Across UAE" },
    { icon: "🏆", text: "Al Malik Groups — Quality You Can Trust" },
    { icon: "📦", text: "Bulk Orders Welcome — Special Business Rates" },
    { icon: "🎨", text: "Wide Range of Art & Craft Supplies" },
    { icon: "🖊️", text: "School, Office & Corporate Stationery" },
    { icon: "💳", text: "Easy Returns & Secure Payments" },
    { icon: "⭐", text: "Trusted by Schools, Businesses & Individuals" },
  ];

  return (
    <div className="w-full overflow-hidden bg-red-700 text-white py-2">
      <Marquee speed={80} gradient={false}>
        {items.map((item, i) => (
          <span
            key={i}
            className="mx-10 shrink-0 text-xs md:text-sm font-semibold uppercase tracking-wide flex items-center gap-2"
          >
            <span>{item.icon}</span>
            <span>{item.text}</span>
            <span className="mx-6 text-white/30">|</span>
          </span>
        ))}
      </Marquee>
    </div>
  );
}

export default HeaderMarquee;
