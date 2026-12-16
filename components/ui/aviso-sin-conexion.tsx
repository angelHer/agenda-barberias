"use client";

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

const suscribir = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

/** Fixed banner while the device is offline. */
export function AvisoSinConexion() {
  const enLinea = useSyncExternalStore(suscribir, () => navigator.onLine, () => true);
  if (enLinea) return null;
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-ink px-4 py-2 text-sm font-medium text-white">
      <WifiOff size={16} aria-hidden="true" />
      Sin conexión. Revisa tu internet; en cuanto vuelva, sigue donde te quedaste.
    </div>
  );
}
