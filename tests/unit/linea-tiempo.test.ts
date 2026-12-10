import { describe, expect, it } from "vitest";
import { construirLineaTiempo, type CitaAgenda } from "@/lib/panel/linea-tiempo";

const h = (hhmm: string) => new Date(`2026-12-10T${hhmm}:00Z`);

function cita(id: string, inicio: string, fin: string, extra: Partial<CitaAgenda> = {}): CitaAgenda {
  return {
    id,
    clienteId: `c-${id}`,
    cliente: `Cliente ${id}`,
    servicio: "Corte",
    duracionMin: 40,
    barbero: "Luis",
    barberoId: "luis",
    inicio: h(inicio),
    fin: h(fin),
    estado: "confirmada",
    nuevo: false,
    ...extra,
  };
}

describe("construirLineaTiempo", () => {
  const base = {
    horario: [[h("10:00"), h("20:00")]] as [Date, Date][],
    ahora: h("11:40"),
    conHuecos: true,
  };

  it("etiqueta atendido, en silla, sigue, nuevo y no vino", () => {
    const { filas, resumen } = construirLineaTiempo({
      ...base,
      citas: [
        cita("a", "10:00", "10:45", { estado: "atendida" }),
        cita("b", "11:30", "12:30"),
        cita("c", "12:30", "13:10"),
        cita("d", "15:00", "15:40", { nuevo: true }),
        cita("e", "10:45", "11:15", { estado: "no_asistio" }),
        cita("x", "16:00", "16:40", { estado: "cancelada" }),
      ],
      bloqueos: [{ id: "k", inicio: h("14:00"), fin: h("15:00"), motivo: "Comida" }],
    });
    const etiquetas = Object.fromEntries(
      filas.flatMap((f) => (f.tipo === "cita" ? [[f.cita.id, f.etiqueta]] : [])),
    );
    expect(etiquetas).toEqual({ a: "Atendido", b: "En silla", c: "Sigue", d: "Nuevo", e: "No vino" });
    expect(filas.find((f) => f.tipo === "cita" && f.cita.id === "b")).toMatchObject({ enCurso: true, destino: "terminar" });
    expect(filas.find((f) => f.tipo === "cita" && f.cita.id === "c")).toMatchObject({ destino: "ficha" });
    expect(resumen).toEqual({ citas: 5, huecos: 2, nuevos: 1 }); // 13:10–14:00 and 15:40–20:00
  });

  it("los huecos libres respetan bloqueos, citas y empiezan desde ahora", () => {
    const { filas } = construirLineaTiempo({
      ...base,
      citas: [cita("b", "11:30", "12:30")],
      bloqueos: [{ id: "k", inicio: h("14:00"), fin: h("15:00"), motivo: "Comida" }],
    });
    const libres = filas.filter((f) => f.tipo === "libre").map((f) => (f.tipo === "libre" ? [f.inicio.toISOString().slice(11, 16), f.minutos] : []));
    expect(libres).toEqual([
      ["12:30", 90],
      ["15:00", 300],
    ]);
  });

  it("sin huecos en la vista combinada del dueño", () => {
    const { filas, resumen } = construirLineaTiempo({ ...base, conHuecos: false, citas: [cita("b", "11:30", "12:30")], bloqueos: [] });
    expect(filas.every((f) => f.tipo !== "libre")).toBe(true);
    expect(resumen.huecos).toBe(0);
  });

  it("una cita que ya terminó sin cerrarse queda 'Por cerrar' y abre Terminar cita", () => {
    const { filas } = construirLineaTiempo({ ...base, citas: [cita("p", "10:00", "10:40")], bloqueos: [] });
    expect(filas[0]).toMatchObject({ etiqueta: "Por cerrar", destino: "terminar" });
  });
});
