import { toast } from "react-hot-toast";

export const handleAuthError = (res, navigate) => {
  if (!res || res.status === 401 || res.status === 403) {
    localStorage.removeItem("adminToken");
    window.dispatchEvent(new Event("authChanged"));
    toast.error("Token expired, please login again");
    if (navigate) {
      navigate("/admin", { replace: true });
    }
    return true;
  }
  return false;
};

export const checkAuthAndRedirect = (token, navigate) => {
  if (!token) {
    localStorage.removeItem("adminToken");
    window.dispatchEvent(new Event("authChanged"));
    toast.error("Token expired, please login again");
    if (navigate) {
      navigate("/admin", { replace: true });
    }
    return false;
  }
  return true;
};
