import React, { createContext, useContext, useState, useEffect } from "react";

const SiteConfigContext = createContext();

const DEFAULT_CONFIG = {
  phone: "+971 50 754 5834",
  whatsapp: "971507545834",
  email: "almalikgroup@gmail.com",
  supportEmail: "support@almalik.ae",
  address: "Al Malik General Enterprises, Deira, Dubai, United Arab Emirates",
  workingHours: "Mon - Sat: 9:00 AM - 8:00 PM",
  branch1Name: "Head Office (Branch - 1)",
  branch2Name: "Branch - 2 (Al Malik Establishment)",
  branch2Phone: "04-2714141",
  branch2Whatsapp: "971507545834",
  branch2Email: "amest@emirates.net.ae",
  branch2Address: "Al Muteena Street, Opposite Marco Polo Hotel, Dubai – UAE",
  floatingCallNumber: "+971 50 754 5834",
  whatsappWidgetNumber: "971507545834",
  whatsappWidgetMsg: "Hello! I'm reaching out from Al Malik Groups website regarding your products and services.",
  heroSlides: [
    {
      badge: "Trusted Since 1973",
      heading: "Quality Products. Trusted Service.",
      description: "Discover quality stationery and essential supplies for schools, offices, businesses, and everyday needs.",
      primaryLabel: "Explore Products",
      primaryLink: "/products",
      secondaryLabel: "Contact Us",
      secondaryLink: "/contact",
      desktop: "",
      mobile: "",
    },
    {
      badge: "Wholesale & Bulk Supply",
      heading: "Everything You Need, All in One Place",
      description: "Reliable stationery solutions and bulk supplies for businesses, schools, retailers, and organizations across the UAE.",
      primaryLabel: "Shop Now",
      primaryLink: "/products",
      secondaryLabel: "Get a Quote",
      secondaryLink: "/contact",
      desktop: "",
      mobile: "",
    },
    {
      badge: "Serving Businesses Across the UAE",
      heading: "Your Trusted Partner for Quality Supplies",
      description: "From everyday essentials to bulk requirements, we deliver quality products with dependable service you can count on.",
      primaryLabel: "Browse Products",
      primaryLink: "/products",
      secondaryLabel: "Contact Us",
      secondaryLink: "/contact",
      desktop: "",
      mobile: "",
    },
  ],
  facebook: "",
  instagram: "",
  linkedin: "",
  footerBio: "Al Malik Groups is a leading provider of quality office supplies, stationery, and technology solutions across all 7 Emirates in the UAE.",
};

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);

  const fetchConfig = async () => {
    try {
      // Bust any browser/proxy cache completely
      const res = await fetch(`/api/site-config?_t=${Date.now()}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
        },
      });
      if (res.ok) {
        const data = await res.json();
        setConfig((prev) => ({ ...prev, ...data }));
      }
    } catch (err) {
      console.error("Failed to load site config:", err);
    } finally {
      setLoading(false);
    }
  };

  const refreshConfig = async (immediateData = null) => {
    // 1. Immediately update in-memory state on the spot if partial/new data provided
    if (immediateData && typeof immediateData === "object") {
      setConfig((prev) => ({ ...prev, ...immediateData }));
    }

    // 2. Fetch fresh server-verified state without caching
    await fetchConfig();

    // 3. Broadcast to all open tabs/windows in the browser
    try {
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("almalik_site_config_channel");
        channel.postMessage({ type: "SYNC_CONFIG", data: immediateData, timestamp: Date.now() });
        channel.close();
      }
    } catch (e) {
      // Ignore broadcast channel errors in older browsers
    }

    // 4. Trigger localStorage storage event for cross-tab sync
    try {
      localStorage.setItem("almalik_site_config_sync", Date.now().toString());
    } catch (e) {}

    // 5. Fire window event for in-tab listeners
    window.dispatchEvent(new CustomEvent("siteConfigUpdated", { detail: immediateData }));
  };

  useEffect(() => {
    fetchConfig();

    // ── NATIVE REAL-TIME WEBSOCKET LISTENER ──
    let ws = null;
    let reconnectTimeout = null;
    let pingInterval = null;
    let isUnmounted = false;

    const connectWebSocket = () => {
      if (isUnmounted) return;

      try {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/ws`;

        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log("⚡ Live WebSocket connected for real-time site updates");
          // Heartbeat ping every 25 seconds
          if (pingInterval) clearInterval(pingInterval);
          pingInterval = setInterval(() => {
            if (ws && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: "PING" }));
            }
          }, 25000);
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === "SITE_CONFIG_UPDATED" && msg.data) {
              console.log("📡 [WebSocket] Live site config update received on the spot");
              setConfig((prev) => ({ ...prev, ...msg.data }));
            } else if (msg.type === "SHIPPING_CONFIG_UPDATED" && msg.data) {
              console.log("📡 [WebSocket] Live shipping rates update received on the spot");
              setConfig((prev) => ({
                ...prev,
                shipping: { ...(prev.shipping || {}), ...msg.data },
              }));
            }

            // Dispatch global event for all app components (orders, tracking, real-time sync)
            window.dispatchEvent(new CustomEvent("almalik_ws_event", { detail: msg }));
          } catch (err) {
            console.error("WS message parse error:", err);
          }
        };

        ws.onclose = () => {
          if (pingInterval) clearInterval(pingInterval);
          if (!isUnmounted) {
            reconnectTimeout = setTimeout(connectWebSocket, 3000);
          }
        };

        ws.onerror = () => {
          if (ws) ws.close();
        };
      } catch (err) {
        if (!isUnmounted) {
          reconnectTimeout = setTimeout(connectWebSocket, 5000);
        }
      }
    };

    connectWebSocket();

    // Listen for cross-tab BroadcastChannel notifications
    let channel = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("almalik_site_config_channel");
        channel.onmessage = (event) => {
          if (event.data?.type === "SYNC_CONFIG") {
            if (event.data.data) {
              setConfig((prev) => ({ ...prev, ...event.data.data }));
            }
            fetchConfig();
          }
        };
      }
    } catch (e) {}

    // Listen for cross-tab localStorage sync
    const handleStorage = (e) => {
      if (e.key === "almalik_site_config_sync") {
        fetchConfig();
      }
    };
    window.addEventListener("storage", handleStorage);

    // Listen for same-window custom updates
    const handleLocalUpdate = (e) => {
      if (e.detail) {
        setConfig((prev) => ({ ...prev, ...e.detail }));
      }
      fetchConfig();
    };
    window.addEventListener("siteConfigUpdated", handleLocalUpdate);

    // Auto-sync whenever user focuses the browser tab
    const handleFocus = () => {
      fetchConfig();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      isUnmounted = true;
      if (pingInterval) clearInterval(pingInterval);
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (ws) ws.close();
      if (channel) channel.close();
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("siteConfigUpdated", handleLocalUpdate);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const getWhatsAppLink = (message = "", targetNumber = null) => {
    const rawNumber = (targetNumber || config.whatsappWidgetNumber || config.whatsapp || "").replace(/[^0-9]/g, "");
    const cleanNumber = rawNumber.startsWith("00") ? rawNumber.substring(2) : rawNumber;
    return `https://wa.me/${cleanNumber}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
  };

  return (
    <SiteConfigContext.Provider value={{ config, loading, refreshConfig, getWhatsAppLink }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  const context = useContext(SiteConfigContext);
  if (!context) {
    throw new Error("useSiteConfig must be used within a SiteConfigProvider");
  }
  return context;
}
