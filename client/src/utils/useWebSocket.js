import { useEffect } from "react";

/**
 * Hook to listen for real-time WebSocket events dispatched by the application
 * @param {string|string[]} eventTypes - Type of WebSocket event (e.g. 'ORDER_UPDATED') or array of types
 * @param {Function} handler - Callback invoked with (data, fullMessage)
 */
export function useWebSocketEvent(eventTypes, handler) {
  useEffect(() => {
    if (!handler) return;

    const listener = (e) => {
      if (!e.detail) return;
      const types = Array.isArray(eventTypes) ? eventTypes : [eventTypes];
      if (types.includes(e.detail.type) || eventTypes === "*") {
        handler(e.detail.data, e.detail);
      }
    };

    window.addEventListener("almalik_ws_event", listener);
    return () => {
      window.removeEventListener("almalik_ws_event", listener);
    };
  }, [eventTypes, handler]);
}

export default useWebSocketEvent;
