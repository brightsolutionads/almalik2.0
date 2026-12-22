import { Link, useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react";

export default function SubHeader() {
    const [categories, setCategories] = useState([]);
    const [hoveredSectionId, setHoveredSectionId] = useState(null);
    const containerRef = useRef(null);
    const location = useLocation();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch("/api/category?limit=1000");
                const data = await res.json();
                setCategories(data.data || []);
            } catch (error) {
                console.error(error);
            }
        };

        fetchCategories();
    }, []);

    // Close any open dropdown on route changes
    useEffect(() => {
        setHoveredSectionId(null);
    }, [location.pathname, location.search]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setHoveredSectionId(null);
            }
        };
        document.addEventListener("click", handleOutsideClick);
        return () => document.removeEventListener("click", handleOutsideClick);
    }, []);

    // Get unique sections, filtering out any categories without a section
    const sections = categories.filter(
        (category, index, self) =>
            category.sectionId && index === self.findIndex(
                (item) => item.sectionId?._id === category.sectionId?._id)
    ).sort((a, b) => b.sectionId.name.localeCompare(a.sectionId.name)); // Sort desc by section name

    const handleClose = () => {
        setHoveredSectionId(null);
    };

    return (
        <div ref={containerRef} className="bg-white border-b border-gray-100 hidden lg:block sticky top-[75px] z-50">
            <div className="container mx-auto px-4 md:px-8">
                <ul className="flex items-center justify-center gap-12">

                    {sections.map((section) => {
                        const sectionCategories = categories.filter(
                            (category) => category.sectionId?._id === section.sectionId?._id);
                        const isOpen = hoveredSectionId === section.sectionId._id;

                        return (
                            <li
                                key={section.sectionId._id}
                                className="relative py-3"
                                onMouseEnter={() => setHoveredSectionId(section.sectionId._id)}
                                onMouseLeave={() => setHoveredSectionId(null)}
                            >
                                {/* SECTION */}
                                <Link
                                    to={`/section/${encodeURIComponent(section.sectionId.name)}?id=${section.sectionId._id}`}
                                    onClick={handleClose}
                                    className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                                        isOpen ? "text-[#364f85]" : "text-gray-600 hover:text-[#364f85]"
                                    }`}
                                >
                                    {section.sectionId.name}

                                    <svg
                                        className={`w-3 h-3 transition-transform duration-200 ${
                                            isOpen ? "rotate-180 text-[#364f85]" : ""
                                        }`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M19 9l-7 7-7-7"
                                        />
                                    </svg>
                                </Link>

                                {/* DROPDOWN */}
                                <div
                                    className={`absolute top-full left-1/2 -translate-x-1/2 mt-0 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 transition-all duration-200 z-50 ${
                                        isOpen
                                            ? "opacity-100 visible pointer-events-auto translate-y-0"
                                            : "opacity-0 invisible pointer-events-none -translate-y-1"
                                    }`}
                                >
                                    {sectionCategories.map((category) => (
                                        <Link
                                            key={category._id}
                                            to={`/category/${encodeURIComponent(category.name)}?id=${category._id}`}
                                            onClick={handleClose}
                                            className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-blue-50 hover:text-[#364f85] transition-colors"
                                        >
                                            {category.name}
                                        </Link>
                                    ))}
                                </div>
                            </li>
                        );
                    })}

                </ul>
            </div>
        </div>
    );
}
