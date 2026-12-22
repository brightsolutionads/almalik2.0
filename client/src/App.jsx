import { Routes, Route, BrowserRouter, Navigate, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import AdminLogin from "./pages/AdminLogin";
import DashboardHome from "./pages/admin/DashboardHome";
import Products from "./pages/admin/Products";
import Categories from "./pages/admin/Categories";
import Sections from "./pages/admin/Sections";
import Blogs from "./pages/admin/Blogs";
import Reviews from "./pages/admin/Reviews";
import UserManagement from "./pages/admin/UserManagement";
import SiteConfigPage from "./pages/admin/SiteConfig";
import HeroBanners from "./pages/admin/HeroBanners";
import SectionPage from "./pages/SectionPage";
import Header from "./components/Header";
import PrivateRoute from "./components/PrivateRoute";
import FooterCom from "./components/FooterComp";
import BlogAndNewsDetails from "./pages/BlogAndNewsDetails";
import ScrollToTop from "./components/ScrollToTop";
import HeaderMarquee from "./components/HeaderMarquee";
import About from "./pages/About";
import Wishlist from "./components/Wishlist";
import Whatsapp from "./components/Whatsapp";
import Missing from "./components/Missing";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import { Toaster } from "react-hot-toast";
import SubHeader from "./components/SubHeader";
import ProductDetails from "./pages/ProductDetails";
import CategoryPage from "./pages/CategoryPage";
import BlogsAndNews from "./pages/BlogAndNews";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Profile from "./pages/customer/Profile";
import Cart from "./pages/Cart";
import CartDrawer from "./components/CartDrawer";
import CustomerRoute from "./components/CustomerRoute";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { SiteConfigProvider } from "./context/SiteConfigContext";

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      <ScrollToTop />
      <Toaster
        position="top-right" // top-right corner
        reverseOrder={false} // newest toast at top
        toastOptions={{
          duration: 3000, // auto-close after 3 seconds
          style: {
            borderRadius: "8px",
            padding: "16px",
            color: "#fff",
            fontWeight: "500",
          },
          success: {
            style: {
              background: "#4CAF50", // green
              color: "#fff",
            },
          },
          error: {
            style: {
              background: "#f44336", // red
              color: "#fff",
            },
          },
        }}
      />
      {!isAdminRoute && <HeaderMarquee />}
      {!isAdminRoute && <Header />}
      {!isAdminRoute && <SubHeader />}
      {!isAdminRoute && <CartDrawer />}
      {!isAdminRoute && <Whatsapp />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/profile"
          element={
            <CustomerRoute>
              <Profile />
            </CustomerRoute>
          }
        />
        <Route path="/cart" element={<Cart />} />
        <Route path="*" element={<Missing />} />
        <Route path="/about-us" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/help-support" element={<FAQ />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-conditions" element={<TermsConditions />} />
        <Route path="/terms-and-conditions" element={<TermsConditions />} />
        <Route path="/wish-list" element={<Wishlist />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/section/:sectionName" element={<SectionPage />} />
        <Route path="/category/:categoryName" element={<CategoryPage />} />
        <Route path="/blog-news" element={<BlogsAndNews />} />
        <Route path="/blog-news/:id" element={<BlogAndNewsDetails />} />
        <Route
          path="/admin/dashboard"
          element={
            <PrivateRoute>
              <DashboardHome />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <PrivateRoute>
              <Products />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/blogs"
          element={
            <PrivateRoute>
              <Blogs />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/reviews"
          element={
            <PrivateRoute>
              <Reviews />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <PrivateRoute>
              <Categories />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/sections"
          element={
            <PrivateRoute>
              <Sections />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <PrivateRoute>
              <UserManagement />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/site-config"
          element={
            <PrivateRoute>
              <SiteConfigPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/hero-banners"
          element={
            <Navigate to="/admin/site-config" replace />
          }
        />
      </Routes>
      {!isAdminRoute && <FooterCom />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <SiteConfigProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </SiteConfigProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
