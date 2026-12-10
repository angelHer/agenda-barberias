import { describe, expect, it } from "vitest";
import { fromZonedTime } from "date-fns-tz";
import {
  calcularDisponibilidad,
  diasReservables,
  elegirBarbero,
  type BarberoAgenda,
  type EntradaDisponibilidad,
  type Horario,
} from "@/lib/disponibilidad";

const TZ = "America/Mexico_City";
const local = (fechaHora: string) => fromZonedTime(fechaHora, TZ);
// 2026-12-10 is a Thursday (día 4); 2026-12-14 is a Monday.
const JUEVES = "2026-12-10";

const horarioBarberia: Horario[] = [0, 2, 3, 4, 5, 6].map((dia) => ({ diaSemana: dia, abre: "10:00", cierra: "20:00" }));

function barbero(id: string, extra: Partial<BarberoAgenda> = {}): BarberoAgenda {
  return { id, horarios: [], ocupados: [], ...extra };
}

function entrada(extra: Partial<EntradaDisponibilidad> = {}): EntradaDisponibilidad {
  return {
    fecha: JUEVES,
    zonaHoraria: TZ,
    duracionMin: 40,
    ahora: local("2026-12-09T12:00"),
    anticipacionMinMinutos: 60,
    ventanaMaxDias: 14,
    horariosBarberia: horarioBarberia,
    barberos: [barbero("luis")],
    ...extra,
  };
}

const horas = (slots: { inicio: Date; barberos: string[] }[], soloLibres = true) =>
  slots
    .filter((s) => !soloLibres || s.barberos.length > 0)
    .map((s) => s.inicio.toLocaleTimeString("es-MX", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }));

describe("calcularDisponibilidad", () => {
  it("genera inicios cada 15 minutos donde cabe completo el servicio", () => {
    const slots = calcularDisponibilidad(entrada());
    const h = horas(slots);
    expect(h[0]).toBe("10:00");
    expect(h[1]).toBe("10:15");
    expect(h.at(-1)).toBe("19:15"); // 19:15 + 40 = 19:55 ≤ 20:00
    expect(h).not.toContain("19:30");
    expect(h).toHaveLength(38);
  });

  it("la duración del servicio cambia el último inicio posible", () => {
    const h = horas(calcularDisponibilidad(entrada({ duracionMin: 60 })));
    expect(h.at(-1)).toBe("19:00");
  });

  it("días cerrados no tienen horarios", () => {
    expect(calcularDisponibilidad(entrada({ fecha: "2026-12-14" }))).toEqual([]);
  });

  it("intersecta con el horario propio del barbero", () => {
    const memo = barbero("memo", { horarios: [{ diaSemana: 4, abre: "12:00", cierra: "22:00" }] });
    const h = horas(calcularDisponibilidad(entrada({ barberos: [memo] })));
    expect(h[0]).toBe("12:00");
    expect(h.at(-1)).toBe("19:15");
  });

  it("un barbero con horario propio que no trabaja ese día no tiene horarios", () => {
    const memo = barbero("memo", { horarios: [{ diaSemana: 5, abre: "10:00", cierra: "20:00" }] });
    expect(horas(calcularDisponibilidad(entrada({ barberos: [memo] })))).toEqual([]);
  });

  it("resta citas: los inicios que traslapan quedan ocupados", () => {
    const luis = barbero("luis", { ocupados: [{ inicio: local(`${JUEVES}T11:00`), fin: local(`${JUEVES}T11:45`) }] });
    const slots = calcularDisponibilidad(entrada({ barberos: [luis] }));
    const libres = horas(slots);
    expect(libres).toContain("10:15"); // 10:15–10:55 cabe antes
    expect(libres).not.toContain("10:30"); // 10:30–11:10 traslapa
    expect(libres).not.toContain("11:30");
    expect(libres).toContain("11:45"); // justo al terminar
    expect(horas(slots, false)).toContain("10:30"); // se muestra tachado
  });

  it("resta bloqueos (comida)", () => {
    const luis = barbero("luis", { ocupados: [{ inicio: local(`${JUEVES}T14:00`), fin: local(`${JUEVES}T15:00`) }] });
    const libres = horas(calcularDisponibilidad(entrada({ barberos: [luis] })));
    expect(libres).toContain("13:15");
    expect(libres).not.toContain("13:30");
    expect(libres).not.toContain("14:45");
    expect(libres).toContain("15:00");
  });

  it("respeta la anticipación mínima", () => {
    const h = horas(
      calcularDisponibilidad(entrada({ ahora: local(`${JUEVES}T12:10`), anticipacionMinMinutos: 60 })),
      false,
    );
    expect(h[0]).toBe("13:15");
  });

  it("respeta la ventana máxima de reserva", () => {
    expect(calcularDisponibilidad(entrada({ ahora: local("2026-11-20T12:00"), ventanaMaxDias: 14 }))).toEqual([]);
    expect(calcularDisponibilidad(entrada({ ahora: local("2026-11-27T12:00"), ventanaMaxDias: 14 })).length).toBeGreaterThan(0);
  });

  it("con Cualquiera une los horarios de todos los barberos", () => {
    const luis = barbero("luis", { ocupados: [{ inicio: local(`${JUEVES}T10:00`), fin: local(`${JUEVES}T12:00`) }] });
    const tono = barbero("tono", { ocupados: [{ inicio: local(`${JUEVES}T11:00`), fin: local(`${JUEVES}T13:00`) }] });
    const slots = calcularDisponibilidad(entrada({ barberos: [luis, tono] }));
    const en = (hora: string) => slots.find((s) => horas([s], false)[0] === hora)?.barberos;
    expect(en("10:00")).toEqual(["tono"]);
    expect(en("11:00")).toEqual([]);
    expect(en("12:00")).toEqual(["luis"]);
    expect(en("13:00")).toEqual(["luis", "tono"]);
  });
});

describe("elegirBarbero", () => {
  it("asigna al barbero libre con menos citas ese día", () => {
    expect(elegirBarbero(["luis", "tono", "memo"], { luis: 5, tono: 2, memo: 3 })).toBe("tono");
  });
  it("en empate respeta el orden recibido", () => {
    expect(elegirBarbero(["memo", "luis"], { luis: 1, memo: 1 })).toBe("memo");
  });
  it("sin barberos libres devuelve null", () => {
    expect(elegirBarbero([], {})).toBeNull();
  });
});

describe("diasReservables", () => {
  it("lista 14 días y deshabilita los cerrados", () => {
    const dias = diasReservables({
      ahora: local("2026-12-09T12:00"),
      zonaHoraria: TZ,
      ventanaMaxDias: 14,
      horariosBarberia: horarioBarberia,
    });
    expect(dias).toHaveLength(14);
    expect(dias[0]).toMatchObject({ fecha: "2026-12-09", abierto: true });
    expect(dias.find((d) => d.fecha === "2026-12-14")?.abierto).toBe(false);
  });
});
