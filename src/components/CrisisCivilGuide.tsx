import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Coins, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  Wallet,
  Briefcase,
  Bell,
  ArrowRight,
  Building2
} from 'lucide-react';

// Tramos mensuales de impuesto a las ganancias 2026 (Autoridad Tributaria, lehavot ezer 2026)
const BRACKETS_2026: [number, number][] = [
  [7010, 0.10],
  [10060, 0.14],
  [16150, 0.20],
  [22440, 0.31],
  [46690, 0.35],
  [60130, 0.47],
  [Infinity, 0.50]
];

const monthlyTax = (income: number) => {
  let tax = 0;
  let prev = 0;
  for (const [top, rate] of BRACKETS_2026) {
    if (income <= prev) break;
    tax += (Math.min(income, top) - prev) * rate;
    prev = top;
  }
  return tax;
};

export const CrisisCivilGuide: React.FC = () => {
  const [activeChip, setActiveChip] = useState<'salklita' | 'teummas' | 'pikud'>('salklita');

  // Card 1: Sal Klitá & Alquiler Month & Status
  const [aliyahMonth, setAliyahMonth] = useState<number>(14);
  const [isDetailOpen1, setIsDetailOpen1] = useState(false);

  // Card 2: Teum Mas
  const [mainSalary, setMainSalary] = useState<number>(7000);
  const [secondarySalary, setSecondarySalary] = useState<number>(3500);
  const [isDetailOpen2, setIsDetailOpen2] = useState(false);


  // Calculations for Teum Mas
  // Sin Teum Mas: el 2º empleador retiene la tasa máxima (47%).
  // Con Teum Mas: estimado = impuesto sobre el total − impuesto sobre el sueldo principal (sin puntos de crédito).
  const taxWithout = Math.round(secondarySalary * 0.47);
  const taxWith = Math.round(monthlyTax(mainSalary + secondarySalary) - monthlyTax(mainSalary));
  const withPct = secondarySalary > 0 ? Math.round((taxWith / secondarySalary) * 100) : 0;
  const taxSaved = Math.max(0, taxWithout - taxWith);

  const scrollToCard = (id: 'salklita' | 'teummas' | 'pikud') => {
    setActiveChip(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Timeline position calculation for notebook badge
  const calculateMarkerLeft = () => {
    if (aliyahMonth <= 6) {
      return Math.max(4, Math.min(26, (aliyahMonth / 6) * 26));
    }
    if (aliyahMonth <= 30) {
      return 27 + ((aliyahMonth - 6) / 24) * 58;
    }
    return Math.min(94, 86 + ((aliyahMonth - 30) / 10) * 8);
  };

  const goToWarSection = () => {
    window.history.pushState({ tabId: 'war' }, '', '/guerra-y-emergencias');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0 });
  };

  const fmtN = (n: number) => n.toLocaleString('es-AR');
  const stage = aliyahMonth <= 6 ? 0 : aliyahMonth <= 30 ? 1 : 2;

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <section aria-label="Encabezado" className="rounded-[28px] sm:rounded-[36px] bg-menta p-6 sm:p-12 flex flex-wrap items-end justify-between gap-8">
        <div className="flex-[999_1_480px] min-w-0">
          <p className="mb-3 text-sm font-semibold text-[#136B45]">Con datos del Ministerio de Aliá y la Autoridad Tributaria</p>
          <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Tu plata<br />como oleh</h1>
          <p className="mt-4 text-lg sm:text-xl max-w-[42ch]">Sal Klitá, ayuda de alquiler y qué hacer si tienes dos trabajos.</p>
        </div>
        <div className="flex flex-wrap gap-2 max-w-[320px]" role="group" aria-label="Ir a">
          {([['salklita', 'Sal Klitá y alquiler'], ['teummas', 'Dos trabajos'], ['pikud', 'Pikud HaOref']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => scrollToCard(id)} className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold ${activeChip === id ? 'bg-ink text-white' : 'bg-white hover:bg-[#F4F5F9]'}`}>{label}</button>
          ))}
        </div>
      </section>

      {/* Sal Klitá y alquiler */}
      <section id="salklita" aria-labelledby="mes" className="scroll-mt-24 rounded-[28px] sm:rounded-[36px] bg-niebla p-6 sm:p-9 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <h2 id="mes" className="dsp text-[clamp(2.4rem,5vw,4.5rem)]">¿Qué cobras este mes?</h2>
          <div className="flex items-center gap-3">
            <label htmlFor="mes-input" className="font-semibold">Llevo en Israel</label>
            <div className="flex items-center gap-2 rounded-full bg-white pl-4 pr-1.5 py-1.5">
              <input id="mes-input" type="number" min={1} max={72} value={aliyahMonth} onChange={(e) => setAliyahMonth(Math.max(1, Number(e.target.value) || 1))} className="dsp w-14 text-3xl bg-transparent focus:outline-none" />
              <span className="text-[15px]">meses</span>
              <button type="button" aria-label="Un mes menos" onClick={() => setAliyahMonth(Math.max(1, aliyahMonth - 1))} className="w-10 h-10 rounded-full bg-niebla font-bold text-lg">−</button>
              <button type="button" aria-label="Un mes más" onClick={() => setAliyahMonth(Math.min(72, aliyahMonth + 1))} className="w-10 h-10 rounded-full bg-ink text-white font-bold text-lg">+</button>
            </div>
          </div>
        </div>

        <div className="hidden md:block">
          <div className="relative h-10">
            <div className="absolute -translate-x-1/2 flex flex-col items-center transition-all duration-300" style={{ left: `${calculateMarkerLeft()}%` }}>
              <span className="bg-ink text-white text-sm font-bold px-3 py-1 rounded-full whitespace-nowrap">Tú: mes {aliyahMonth}</span>
              <span className="w-1 h-6 bg-ink" />
            </div>
          </div>
          <div className="flex rounded-[18px] overflow-hidden h-20">
            <div className="w-[28%] bg-mar text-white px-4 flex flex-col justify-center"><span className="font-bold">Sal Klitá</span><span className="text-sm text-[#DCE3FF]">7 pagos en 6 meses</span></div>
            <div className="w-[58%] bg-sabra px-4 flex flex-col justify-center"><span className="font-bold">Ayuda de alquiler</span><span className="text-sm">Meses 7 a 30. Llega sola a tu cuenta.</span></div>
            <div className="w-[14%] bg-[#D9DCE3] px-4 flex flex-col justify-center"><span className="font-bold">Fin</span><span className="text-sm">Desde el mes 31</span></div>
          </div>
          <div className="flex text-sm text-gris mt-2"><span className="w-[28%]">Mes 1</span><span className="w-[58%]">Mes 7</span><span>Mes 31</span></div>
        </div>
        <ol className="md:hidden flex flex-col gap-2">
          {[['Sal Klitá', '7 pagos en 6 meses', 'bg-mar text-white'], ['Ayuda de alquiler', 'Meses 7 a 30. Llega sola a tu cuenta.', 'bg-sabra'], ['Fin', 'Desde el mes 31', 'bg-[#D9DCE3]']].map(([t, d, c], i) => (
            <li key={t} className={`rounded-[18px] p-4 flex items-center justify-between gap-3 ${c}`}>
              <span><span className="block font-bold">{t}</span><span className="block text-sm opacity-90">{d}</span></span>
              {stage === i && <span className="shrink-0 bg-ink text-white text-sm font-bold px-3 py-1 rounded-full">Tú: mes {aliyahMonth}</span>}
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap gap-4">
          <p aria-live="polite" className="flex-[2_1_360px] rounded-[20px] bg-white p-5 text-lg leading-snug">
            {aliyahMonth <= 6 ? (
              <><strong>Mes {aliyahMonth}:</strong> estás cobrando el Sal Klitá (7 pagos en 6 meses: el 1.º en el aeropuerto y 6 mensuales).</>
            ) : aliyahMonth <= 30 ? (
              <><strong>Mes {aliyahMonth}:</strong> estás cobrando la ayuda de alquiler. Termina en el mes 30.</>
            ) : (
              <><strong>Mes {aliyahMonth}:</strong> ya pasaste el mes 30. El Sal Klitá y la ayuda de alquiler terminaron.</>
            )}
          </p>
          <p className="flex-[1_1_260px] rounded-[20px] bg-lavanda p-5 text-[15px] leading-snug">
            ¿Vives en un centro de absorción (merkaz klitá)? Mientras vivas ahí no cobras la ayuda de alquiler. Cuando te mudes, pide el <strong>certificado de salida del centro</strong> (ishur azivat merkaz klitá).
          </p>
        </div>
        {isDetailOpen1 && (
          <div className="rounded-[20px] bg-white p-5 text-[15px] leading-relaxed space-y-3">
            <p className="font-bold">Detalle normativo del Sal Klitá y la Ayuda de Alquiler:</p>
            <ul className="list-disc pl-5 space-y-1.5 ">
              <li>
                <strong>Sal Klitá:</strong> Consiste en <strong>7 pagos</strong> (el primero en el aeropuerto Ben Gurion con entrega de efectivo inicial y transferencia bancaria, seguido de 6 pagos mensuales directos en tu cuenta israelí).
              </li>
              <li>
                <strong>Ayuda de alquiler (Siyua bi'Sjirot):</strong>
                {' Para quienes recibieron el estatus de olé desde el 1 de marzo de 2024: se deposita del mes 7 al mes 30, de forma automática, sin presentar el contrato de alquiler.'}
              </li>
              <li>
                <strong>Meses 7 a 12:</strong> si no trabajas, puedes tener derecho a la ayuda de subsistencia (dmei kiyum) del Ministerio de Aliá. Consulta en tu oficina o al *2994.
              </li>
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gris">
          <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-verde shrink-0" aria-hidden="true" />Fuente: Procedimiento 429 · Ministerio de Aliá · Guía para el oleh (gov.il) · respaldo: Kol Zchut</span>
          <button type="button" onClick={() => setIsDetailOpen1(!isDetailOpen1)} aria-expanded={isDetailOpen1} className="min-h-[44px] px-4 rounded-full bg-white text-ink font-semibold">{isDetailOpen1 ? 'Menos detalle' : 'Ver detalle'}</button>
        </div>
      </section>

      {/* Teum Mas */}
      <section id="teummas" aria-labelledby="teum" className="scroll-mt-24 rounded-[28px] sm:rounded-[36px] bg-ink text-white p-6 sm:p-9 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <p className="font-semibold text-sabra mb-2">¿Tienes dos trabajos?</p>
            <h2 id="teum" className="dsp text-[clamp(2.6rem,6vw,5.5rem)]">Haz el Teum Mas</h2>
          </div>
          <p className="max-w-[40ch] text-[#C9CCD6]">Sin él, el segundo empleador te descuenta el 47%. Pon tus sueldos brutos y mira la diferencia.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex-[1_1_260px] flex flex-col gap-3">
            {[
              { id: 'sueldo-1', label: 'Sueldo principal (bruto)', value: mainSalary, set: setMainSalary },
              { id: 'sueldo-2', label: 'Segundo sueldo (bruto)', value: secondarySalary, set: setSecondarySalary },
            ].map(({ id, label, value, set }) => (
              <label key={id} htmlFor={id} className="rounded-[18px] bg-ink-2 px-5 py-3.5 block">
                <span className="block text-sm text-[#C9CCD6]">{label}</span>
                <span className="flex items-baseline gap-2">
                  <input id={id} type="number" min={0} step={100} value={value} onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))} className="dsp w-full min-w-0 text-4xl bg-transparent focus:outline-none" />
                  <span className="text-2xl font-bold">₪</span>
                </span>
              </label>
            ))}
          </div>
          <div aria-live="polite" className="flex-[2_1_380px] flex flex-col gap-3">
            <div className="rounded-[18px] border-2 border-[#FF6B76] px-5 py-4 flex items-center justify-between gap-4">
              <span><span className="block font-bold">Sin Teum Mas</span><span className="block text-sm text-[#C9CCD6]">47% del segundo sueldo</span></span>
              <span className="dsp shrink-0 whitespace-nowrap text-3xl sm:text-5xl text-[#FF8A93]">{fmtN(taxWithout)} <span className="sh">₪</span></span>
            </div>
            <div className="rounded-[18px] border-2 border-[#5FD69A] px-5 py-4 flex items-center justify-between gap-4">
              <span><span className="block font-bold">Con Teum Mas</span><span className="block text-sm text-[#C9CCD6]">Cerca del {withPct}%, según tus tramos</span></span>
              <span className="dsp shrink-0 whitespace-nowrap text-3xl sm:text-5xl text-[#5FD69A]">{fmtN(taxWith)} <span className="sh">₪</span></span>
            </div>
            <p className="rounded-[18px] bg-sabra text-ink px-5 py-4 text-lg font-bold">Te ahorras cerca de {fmtN(taxSaved)} ₪ por mes.</p>
            <p className="text-sm text-[#C9CCD6]">Estimado con los tramos 2026, sin puntos de crédito.</p>
          </div>
        </div>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[['Pide a cada empleador su Tik Nikuyim', 'Número de deducciones de 9 dígitos'], ['Haz el Teum Mas en gov.il', 'Autoridad Tributaria, gratis'], ['Entrega el certificado al segundo trabajo', 'Vale por un año fiscal']].map(([t, d], i) => (
            <li key={t} className="rounded-[18px] bg-ink-2 p-5">
              <span className="dsp block text-4xl text-sabra">{i + 1}</span>
              <span className="block mt-1 font-bold">{t}</span>
              <span className="block text-sm text-[#C9CCD6]">{d}</span>
            </li>
          ))}
        </ol>
        {isDetailOpen2 && (
          <div className="rounded-[20px] bg-ink-2 text-[#C9CCD6] p-5 text-[15px] leading-relaxed space-y-2">
            <p className="font-bold text-white">¿Por qué te descuentan el 47% y cómo evitarlo?</p>
            <p className="">
              Si tienes más de un empleador y no haces el Teum Mas, cada uno te descuenta impuesto a la tasa máxima (47%).
            </p>
            <p className="">
              El trámite es gratis y se hace online en el área personal de la Autoridad Tributaria. Vale por un año fiscal; muchas veces se renueva solo en enero. Si ya pagaste de más, el descuento extra vuelve en tu próximo sueldo.
            </p>
            <p className="">
              El Teum Mas es solo para el impuesto a las ganancias. Para el Bituaj Leumi hay que coordinar aparte.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#C9CCD6]">
          <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#5FD69A] shrink-0" aria-hidden="true" />Fuente: Autoridad Tributaria · tramos 2026 (gov.il) · respaldo: Kol Zchut</span>
          <button type="button" onClick={() => setIsDetailOpen2(!isDetailOpen2)} aria-expanded={isDetailOpen2} className="min-h-[44px] px-4 rounded-full bg-white text-ink font-semibold">{isDetailOpen2 ? 'Menos detalle' : 'Ver detalle'}</button>
        </div>
      </section>

      <section id="pikud" className="scroll-mt-24 rounded-[28px] sm:rounded-[36px] bg-[#FFE3E5] p-6 sm:p-9 flex flex-wrap items-center justify-between gap-5">
        <div>
          <h2 className="dsp text-[clamp(2.2rem,4.5vw,3.6rem)]">Pikud HaOref y guerra</h2>
          <p className="mt-1">Qué hacer en una alarma, tus derechos en el trabajo y qué pasa con las clases.</p>
        </div>
        <button type="button" onClick={goToWarSection} className="min-h-[52px] px-6 rounded-full bg-ink text-white font-bold inline-flex items-center gap-2"><ArrowRight className="w-4 h-4 text-sabra" aria-hidden="true" />Ver Guerra y emergencias</button>
      </section>
    </div>
  );
};

export default CrisisCivilGuide;
