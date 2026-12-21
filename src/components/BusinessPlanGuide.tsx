import React from 'react';
import { 
  Phone, 
  ChevronRight, 
  TrendingUp, 
  FileText, 
  Landmark, 
  Users, 
  CheckCircle2, 
  Repeat, 
  Rocket,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { SourceBadge } from './SourceBadge';

export const BusinessPlanGuide: React.FC = () => {
  const steps = [
    {
      num: 1,
      title: 'Llama al *2994',
      desc: 'Información de negocios e impuestos, en español. Gratis.',
      isHighlight: false,
    },
    {
      num: 2,
      title: 'Pide cita en un centro Maalot',
      desc: 'Desde gov.il o llamando al centro de tu zona.',
      isHighlight: false,
    },
    {
      num: 3,
      title: 'Diagnóstico y modelo',
      desc: 'Evalúan tu idea y arman el modelo de negocio.',
      isHighlight: false,
    },
    {
      num: 4,
      title: 'Plan de negocio y préstamo',
      desc: 'Te ayudan con el plan (aporte de 250 ₪) y a pedir préstamos.',
      isHighlight: true,
    },
  ];

  const centers = [
    {
      name: 'Gush Dan y Shfelá',
      cities: 'Tel Aviv-Yafo, Holón, Bat Yam, Petaj Tikva, Bnei Brak, Modiín, Ariel, Ramla, Lod, Rishón LeTzión, Rejovot, Yavne',
      phone: '03-5501128',
      tel: 'tel:+97235501128',
    },
    {
      name: 'Jerusalén',
      cities: 'Jerusalén, Beit Shemesh, Maalé Adumim, Gush Etzión',
      phone: '02-6794242 (ext. 3)',
      tel: 'tel:+97226794242',
    },
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <div className="flex flex-wrap gap-5 sm:gap-7">
        <section aria-label="Encabezado" className="flex-[999_1_520px] min-w-0 rounded-[28px] sm:rounded-[36px] bg-mar text-white p-6 sm:p-12">
          <p className="mb-3 text-sm font-semibold text-[#DCE3FF]">Asesoría gratuita del Ministerio de Aliá</p>
          <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Tu negocio<br />en Israel</h1>
          <p className="mt-4 text-lg sm:text-xl text-[#DCE3FF] max-w-[44ch]">De la idea al negocio funcionando, con la asesoría gratuita del Ministerio de Aliá.</p>
        </section>
        <a href="tel:*2994" className="flex-[1_1_300px] rounded-[28px] sm:rounded-[36px] bg-sabra p-6 sm:p-9 flex flex-col justify-between gap-6">
          <p className="font-semibold">Empieza por acá</p>
          <p className="dsp text-[clamp(4rem,9vw,6.5rem)] leading-none">*2994</p>
          <p className="text-[15px]">Información de negocios e impuestos, en español. Gratis.</p>
          <span className="self-start min-h-[48px] px-6 inline-flex items-center gap-2 rounded-full bg-ink text-white font-bold"><Phone className="w-4 h-4" aria-hidden="true" />Llamar</span>
        </a>
      </div>

      <section aria-labelledby="idea" className="pt-2">
        <h2 id="idea" className="dsp text-[clamp(2.6rem,6vw,5.75rem)] mb-8">De la idea a tu negocio</h2>
        <ol className="relative grid gap-7 md:gap-5 md:grid-cols-4">
          <div aria-hidden="true" className="hidden md:block absolute left-6 right-6 top-[22px] h-1.5 rounded-full bg-sabra" />
          <div aria-hidden="true" className="md:hidden absolute top-6 bottom-6 left-[21px] w-1.5 rounded-full bg-sabra" />
          {steps.map((st) => (
            <li key={st.num} className="relative flex md:flex-col gap-4 md:gap-3">
              <span className="dsp relative shrink-0 w-12 h-12 rounded-full bg-ink text-sabra flex items-center justify-center text-2xl border-4 border-white">{st.num}</span>
              <div>
                <h3 className="text-lg font-bold leading-snug">{st.title}</h3>
                <p className="mt-1 text-[15px] text-[#3F3D56] leading-snug">{st.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-wrap gap-5 sm:gap-7 items-stretch">
        <section aria-labelledby="maalot" className="flex-[2_1_480px] min-w-0 rounded-[28px] sm:rounded-[36px] bg-ink text-white p-6 sm:p-9 flex flex-col gap-5">
          <h2 id="maalot" className="dsp text-[clamp(2.4rem,5vw,4.5rem)]">Centros Maalot</h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {centers.map((c) => (
              <li key={c.name} className="rounded-[22px] bg-ink-2 p-5 flex flex-col gap-3">
                <p className="dsp text-3xl text-sabra">{c.name}</p>
                <p className="text-[15px] text-[#C9CCD6] leading-snug">{c.cities}</p>
                <a href={c.tel} className="mt-auto self-start min-h-[48px] px-5 inline-flex items-center gap-2 rounded-full bg-white text-ink font-bold"><Phone className="w-4 h-4" aria-hidden="true" />{c.phone}</a>
              </li>
            ))}
          </ul>
          <a href="https://www.gov.il/he/service/business-centers-new-immigrants-and-returning-residents" target="_blank" rel="noopener noreferrer" className="min-h-[44px] self-start inline-flex items-center gap-1.5 font-semibold text-sabra underline underline-offset-4">
            Otras zonas y solicitud online en gov.il<ChevronRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </section>
        <div className="flex-[1_1_300px] min-w-0 flex flex-col gap-5">
          <section aria-labelledby="quien" className="rounded-[28px] bg-lavanda p-6">
            <h2 id="quien" className="dsp text-[2.4rem]">¿Quién puede usarlo?</h2>
            <p className="mt-3 text-[15px]"><strong>Olim:</strong> hasta 10 años desde la Aliá.</p>
            <p className="mt-2 text-[15px]"><strong>Residentes que vuelven:</strong> con 5 años o más afuera y hasta 2 años de regreso.</p>
            <p className="mt-3 text-sm text-gris">Para el *2994, además, hay que tener más de 21 años.</p>
          </section>
          <section aria-labelledby="incluye" className="rounded-[28px] bg-menta p-6">
            <h2 id="incluye" className="dsp text-[2.4rem]">Qué incluye</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {['Viabilidad', 'Impuestos', 'Préstamos', 'Talleres'].map((t) => <li key={t} className="px-4 py-2 rounded-full bg-white font-semibold">{t}</li>)}
            </ul>
            <p className="mt-3 text-[15px]">Es gratis. Solo el plan de negocio tiene un aporte de 250 ₪; los talleres y cursos, un aporte simbólico.</p>
          </section>
        </div>
      </div>

      <SourceBadge organismo="Ministerio de Aliá e Integración · centros Maalot" sitio="gov.il" fecha="revisado nov 2026" />
    </div>
  );
};
export default BusinessPlanGuide;
