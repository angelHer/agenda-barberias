import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { barberiaOFallar } from "@/lib/datos/barberia";
import { avisoCompleto, VERSION_AVISO_PRIVACIDAD } from "@/lib/privacidad";

export const metadata = { title: "Aviso de privacidad" };

export default async function AvisoPrivacidad({ params }: PageProps<"/[slug]/privacidad">) {
  const { slug } = await params;
  const barberia = await barberiaOFallar(slug);
  const completo = avisoCompleto(barberia);
  const responsable = barberia.privacidad_responsable?.trim() || `La persona que opera ${barberia.nombre}`;
  const contacto = barberia.privacidad_contacto?.trim() || barberia.telefono || "directamente en la barbería";
  return (
    <main className="flex flex-col gap-4 px-5 pt-4 pb-10 text-[15px] leading-relaxed">
      <Link href={`/${slug}`} aria-label="Regresar" className="flex size-11 items-center justify-center rounded-xl border-2 border-line">
        <ChevronLeft size={20} aria-hidden="true" />
      </Link>
      <h1 className="text-[28px] leading-tight font-bold">Aviso de privacidad</h1>
      <p className="text-sm text-muted">Versión {VERSION_AVISO_PRIVACIDAD}</p>

      {!completo && (
        <p role="note" className="rounded-xl bg-acento-suave px-4 py-3 text-sm text-ink">
          La barbería todavía no completa los datos de este aviso.
        </p>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Responsable</h2>
        <p>
          {completo ? `${responsable}, que opera ${barberia.nombre}` : responsable}
          {barberia.privacidad_domicilio?.trim() && `, con domicilio en ${barberia.privacidad_domicilio.trim()}`}, es responsable del
          tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Qué datos usamos</h2>
        <p>Tu nombre, tu número de celular, tus citas y, cuando la barbería los registra, fotos y notas de tus cortes.</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Para qué</h2>
        <ul className="list-disc pl-5">
          <li>Agendar, confirmar, recordarte y administrar tus citas.</li>
          <li>Enviarte mensajes por WhatsApp sobre tus citas y códigos de verificación.</li>
          <li>Guardar tu historial de cortes para que la próxima vez te dejen igual (o mejor).</li>
        </ul>
        <p>No usamos tus datos para publicidad ni los vendemos.</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Fotos de tus cortes</h2>
        <p>
          La barbería puede tomar fotos de tu corte, en las que puede aparecer tu cara, solo para recordar cómo te gusta. No se
          publican ni se usan para promoción. Si no quieres fotos, díselo a tu barbero o pide que se borren.
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Con quién se comparten</h2>
        <p>
          La barbería usa esta aplicación de agenda, cuyo operador trata tus datos como encargado, por cuenta de la barbería y solo
          para dar el servicio. También intervienen los proveedores que lo hacen posible: hospedaje de la aplicación y base de datos, y
          el servicio de mensajería de WhatsApp (Meta). Solo reciben lo necesario para cumplir su función.
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Cuánto tiempo los guardamos</h2>
        <p>
          Mientras sigas siendo cliente de la barbería. Los códigos de verificación y los links de acceso caducan en poco tiempo. Si
          pides la cancelación de tus datos, se eliminan conforme a la ley.
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Tus derechos ARCO</h2>
        <p>
          Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, o revocar tu consentimiento, escribiendo a {contacto}. Te
          responderemos en un máximo de 20 días hábiles.
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Cambios a este aviso</h2>
        <p>Si este aviso cambia, lo publicaremos en esta misma página con una nueva versión.</p>
      </section>
    </main>
  );
}
