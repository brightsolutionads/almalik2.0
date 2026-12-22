import { Link } from "react-router-dom";
import { BsFacebook, BsInstagram, BsLinkedin, BsTwitterX, BsWhatsapp, BsYoutube, BsGeoAlt, BsEnvelope, BsTelephone, BsChevronRight } from "react-icons/bs";
import logowhite from "../assets/almalik_logo.png";
import { useEffect, useState } from "react";
import { useSiteConfig } from "../context/SiteConfigContext";

export default function FooterCom() {
  const [year, setYear] = useState("");
  const [sections, setSections] = useState([]);
  const { config, getWhatsAppLink } = useSiteConfig();

  useEffect(() => {
    setYear(new Date().getFullYear());
    
    // Fetch sections
    const fetchSections = async () => {
      try {
        const res = await fetch("/api/section");
        const data = await res.json();
        setSections(data.data || []);
      } catch (err) {
        console.error("Failed to fetch sections:", err);
      }
    };
    
    fetchSections();
  }, []);

  return (
    <footer className="bg-[#0A1F44] text-white pt-16 relative overflow-hidden">
      {/* Decorative Top Border */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-[#364f85] to-blue-500 opacity-80"></div>
      
      <div className="container mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 pb-12">
          
          {/* Brand Info */}
          <div className="md:col-span-4 lg:col-span-3 space-y-3">
            <Link to="/" className="inline-block">
              <img
                src={logowhite}
                alt="Al Malik Groups Logo"
                className="w-56"
              />
            </Link>

            <p className="text-blue-100/70 text-sm leading-relaxed max-w-md">
              {config.footerBio || "Al Malik Group is a trusted UAE business group established in 1973. Starting as a small stationery business, the group has grown into a diverse organization serving schools, banks, government sectors, companies, and retailers. We focus on providing quality products, reliable services, and customer satisfaction."}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 lg:col-span-1">
            <h3 className="text-lg font-bold mb-6 font-heading tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[#364f85] rounded-full inline-block"></span>
              Links
            </h3>
            <ul className="space-y-3.5">
              <FooterLink to="/">Home</FooterLink>
              <FooterLink to="/about-us">About Us</FooterLink>
              <FooterLink to="/blog-news">Blogs</FooterLink>
              <FooterLink to="/wish-list">Wishlist</FooterLink>
              <FooterLink to="/contact">Contact</FooterLink>
            </ul>
          </div>
          
          {/* Help & Support */}
          <div className="md:col-span-2 lg:col-span-2">
            <h3 className="text-lg font-bold mb-6 font-heading tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[#364f85] rounded-full inline-block"></span>
              Help & Support
            </h3>
            <ul className="space-y-3.5">
              <FooterLink to="/faq">FAQs</FooterLink>
              <FooterLink to="/privacy-policy">Privacy Policy</FooterLink>
              <FooterLink to="/terms-conditions">Terms & Conditions</FooterLink>
              <FooterLink to="/cart">Shopping Cart</FooterLink>
              <FooterLink to="/contact">Support Desk</FooterLink>
            </ul>
          </div>

          {/* Contact Details (Branch 1 - Head Office) */}
          <div className="md:col-span-3 lg:col-span-3">
            <h3 className="text-lg font-bold mb-6 font-heading tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[#364f85] rounded-full inline-block"></span> Head Office</h3>
            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-[#364f85] transition-colors duration-300">
                  <BsTelephone className="text-blue-200" />
                </div>
                <div>
                  <p className="text-white/50 font-medium text-xs uppercase tracking-wider mb-1">Phone</p>
                  <a href={`tel:${config.phone.replace(/[^0-9+]/g, '')}`} className="text-blue-50 font-medium hover:text-white transition-colors duration-300">
                    {config.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-[#364f85] transition-colors duration-300">
                  <BsWhatsapp className="text-blue-200" />
                </div>
                <div>
                  <p className="text-white/50 font-medium text-xs uppercase tracking-wider mb-1">Whatsapp</p>
                  <a href={getWhatsAppLink()} target="_blank" rel="noopener noreferrer" className="text-blue-50 font-medium hover:text-white transition-colors duration-300">
                    {config.whatsapp ? (config.whatsapp.startsWith("+") ? config.whatsapp : `+${config.whatsapp}`) : ""}
                  </a>
                </div>
              </div>
              
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-[#364f85] transition-colors duration-300">
                  <BsEnvelope className="text-blue-200" />
                </div>
                <div>
                  <p className="text-white/50 font-medium text-xs uppercase tracking-wider mb-1">Email</p>
                  <a href={`mailto:${config.email}`} className="text-blue-50 font-medium hover:text-white transition-colors duration-300 block">
                    {config.email}
                  </a>
                  {config.supportEmail && config.supportEmail !== config.email && (
                    <a href={`mailto:${config.supportEmail}`} className="text-white/70 text-xs font-medium hover:text-white transition-colors duration-300 block mt-1">
                      Support: {config.supportEmail}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-[#364f85] transition-colors duration-300">
                  <BsGeoAlt className="text-blue-200" />
                </div>
                <div>
                  <p className="text-white/50 font-medium text-xs uppercase tracking-wider mb-1">Location</p>
                  <p className="text-blue-50 font-medium leading-relaxed">
                    {config.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
         
          {/* Branch 2 Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="text-lg font-bold mb-6 font-heading tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[#364f85] rounded-full inline-block"></span>
              {config.branch2Name || "Branch - 2"}
            </h3>
            
            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-[#364f85] transition-colors duration-300">
                  <BsTelephone className="text-blue-200" />
                </div>
                <div>
                  <p className="text-white/50 font-medium text-xs uppercase tracking-wider mb-1">Phone</p>
                  <a href={`tel:${(config.branch2Phone || "").replace(/[^0-9+]/g, '')}`} className="text-blue-50 font-medium hover:text-white transition-colors duration-300">
                    {config.branch2Phone || ""}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-[#364f85] transition-colors duration-300">
                  <BsWhatsapp className="text-blue-200" />
                </div>
                <div>
                  <p className="text-white/50 font-medium text-xs uppercase tracking-wider mb-1">Whatsapp</p>
                  <a 
                    href={getWhatsAppLink("", config.branch2Whatsapp || config.whatsapp)} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-blue-50 font-medium hover:text-white transition-colors duration-300"
                  >
                    {config.branch2Whatsapp ? (config.branch2Whatsapp.startsWith("+") ? config.branch2Whatsapp : `+${config.branch2Whatsapp}`) : (config.whatsapp ? (config.whatsapp.startsWith("+") ? config.whatsapp : `+${config.whatsapp}`) : "")}
                  </a>
                </div>
              </div>
              
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-[#364f85] transition-colors duration-300">
                  <BsEnvelope className="text-blue-200" />
                </div>
                <div>
                  <p className="text-white/50 font-medium text-xs uppercase tracking-wider mb-1">Email</p>
                  <a href={`mailto:${config.branch2Email || "amest@emirates.net.ae"}`} className="text-blue-50 font-medium hover:text-white transition-colors duration-300">
                    {config.branch2Email || "amest@emirates.net.ae"}
                  </a>
                </div>
              </div>
              
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-[#364f85] transition-colors duration-300">
                  <BsGeoAlt className="text-blue-200" />
                </div>
                <div>
                  <p className="text-white/50 font-medium text-xs uppercase tracking-wider mb-1">Location</p>
                  <p className="text-blue-50 font-medium leading-relaxed">
                    {config.branch2Address || "Al Muteena Street, Opposite Marco Polo Hotel, Dubai – UAE"}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="border-t border-white/10 bg-[#071530]">
        <div className="container mx-auto px-6 lg:px-8 py-5 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 text-blue-100/60 text-xs font-medium">
            <p>© {year} Al Malik Groups. All Rights Reserved.</p>
            <div className="flex items-center gap-4 text-xs">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <span className="text-white/20">•</span>
              <Link to="/terms-conditions" className="hover:text-white transition-colors">
                Terms & Conditions
              </Link>
              <span className="text-white/20">•</span>
              <Link to="/faq" className="hover:text-white transition-colors">
                FAQs
              </Link>
            </div>
          </div>

          <p className="text-blue-100/50 text-xs font-medium tracking-wide">
            Designed By{" "}
            <a
              href="https://bright-uae.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-200 hover:text-white transition-colors font-bold tracking-wider"
            >
              Bright Solution Computer
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

// Micro Components for reusability and cleaner code
function SocialLink({ href, icon: Icon, hoverColor }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-blue-100 transition-all duration-300 ${hoverColor} hover:text-white hover:-translate-y-1 hover:shadow-lg`}
    >
      <Icon className="text-sm" />
    </a>
  );
}

function FooterLink({ to, children }) {
  return (
    <li>
      <Link 
        to={to} 
        className="group flex items-center gap-2 text-blue-100/70 hover:text-white transition-colors duration-300 text-sm font-medium"
      >
        <BsChevronRight className="text-[10px] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-[#364f85]" />
        <span className="group-hover:translate-x-1 transition-transform duration-300">{children}</span>
      </Link>
    </li>
  );
}
