"use client";

import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";

/** Six single-digit boxes with auto-advance, paste and SMS/WhatsApp one-time-code autofill. */
export function CodigoOtp({ nombre, onCompleto, invalido }: { nombre: string; onCompleto?: () => void; invalido?: boolean }) {
  const [digitos, setDigitos] = useState<string[]>(Array(6).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const poner = (desde: number, texto: string) => {
    const limpio = texto.replace(/\D/g, "");
    if (!limpio) return;
    const nuevo = [...digitos];
    let i = desde;
    for (const c of limpio) {
      if (i > 5) break;
      nuevo[i++] = c;
    }
    setDigitos(nuevo);
    refs.current[Math.min(i, 5)]?.focus();
    if (nuevo.every(Boolean)) setTimeout(() => onCompleto?.(), 0);
  };

  const alTeclear = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digitos[i] && i > 0) {
      const nuevo = [...digitos];
      nuevo[i - 1] = "";
      setDigitos(nuevo);
      refs.current[i - 1]?.focus();
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
  };

  const alPegar = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    poner(i, e.clipboardData.getData("text"));
  };

  const siguienteVacio = digitos.findIndex((d) => !d);

  return (
    <div className="flex gap-2">
      <input type="hidden" name={nombre} value={digitos.join("")} />
      {digitos.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          aria-label={`Dígito ${i + 1}`}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          pattern="[0-9]*"
          maxLength={i === 0 ? 6 : 1}
          value={d}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            if (!v) {
              const nuevo = [...digitos];
              nuevo[i] = "";
              setDigitos(nuevo);
            } else if (v.length >= 6) poner(0, v); // one-time-code autofill lands in the first box
            else poner(i, v.slice(-1));
          }}
          onKeyDown={(e) => alTeclear(i, e)}
          onPaste={(e) => alPegar(i, e)}
          onFocus={(e) => e.target.select()}
          className={`h-[60px] w-full min-w-0 flex-1 rounded-xl border-2 bg-surface text-center font-display text-2xl font-extrabold outline-none ${
            invalido ? "border-rust" : d ? "border-ink" : i === siguienteVacio ? "border-[#B4542D]" : "border-line"
          } focus:border-ink`}
        />
      ))}
    </div>
  );
}
