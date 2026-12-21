import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  AlertTriangle,
  CheckSquare
} from 'lucide-react';
import { SourceBadge } from './SourceBadge';

export const BituajLeumiGuide: React.FC = () => {
  const [selectedInjuryType, setSelectedInjuryType] = useState<'accident' | 'repetitive'>('accident');
  const [copiedPhrase, setCopiedPhrase] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // 4 Documentos con casillas (2 de 4 marcados por defecto como en la captura)
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({
    doc1: false,
    doc2: false,
    doc3: false,
    doc4: false,
  });

  const toggleDoc = (id: string) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(checkedDocs).filter(Boolean).length;

  const hebrewPhrases = {
    accident: {
      hebrew: 'נפגעתי בתאונה בעבודה. אבקש תעודה רפואית ראשונה לנפגע בעבודה.',
      spanish: '"Me accidenté en el trabajo. Pido el certificado médico inicial para accidentado laboral."',
    },
    repetitive: {
      hebrew: 'הכאב נגרם מתנועות חוזרות בעבודה. אבקש הפניה לרופא תעסוקתי.',
      spanish: '"El dolor viene de movimientos repetidos en el trabajo. Pido derivación al médico ocupacional."',
    },
  };

  const activePhrase = hebrewPhrases[selectedInjuryType];

  const handleCopyPhrase = () => {
    navigator.clipboard.writeText(activePhrase.hebrew);
    setCopiedPhrase(true);
    setTimeout(() => setCopiedPhrase(false), 2000);
  };

  const stepsByType = {
    accident: [
      { num: 1, title: 'Pide el BL 250 a tu empleador', desc: 'Es la derivación para que te atiendan. Él la completa y firma.' },
      { num: 2, title: 'Ve a tu Kupá con el formulario', desc: 'Al sector de accidentes de trabajo, o a urgencias.' },
      { num: 3, title: 'Recibe el certificado médico', desc: 'El médico anota el diagnóstico y los días que no puedes trabajar.' },
      { num: 4, isFinal: true, title: 'Reclama con el formulario 211', desc: 'En Bituaj Leumi, online o en tu sucursal. Tienes hasta 12 meses.' },
    ],
    repetitive: [
      { num: 1, title: 'Ve a tu médico de familia', desc: 'Cuéntale que el dolor viene de tu trabajo.' },
      { num: 2, title: 'Pide ir al Rofé Taasukatí', desc: 'Es el médico ocupacional de tu Kupá.' },
      { num: 3, title: 'Que quede escrita la relación con el trabajo', desc: 'Bituaj Leumi pide documentos que muestren que el problema viene de tu tarea.' },
      { num: 4, isFinal: true, title: 'Reclama con el formulario 211', desc: 'Describe tu tarea y los movimientos que repites. Tienes hasta 12 meses.' },
    ],
  };
  const steps = stepsByType[selectedInjuryType];

  const documents = [
    { id: 'doc1', title: 'Formulario BL 211 firmado' },
    { id: 'doc2', title: 'Certificado médico, informe de urgencias o informe del médico ocupacional' },
    { id: 'doc3', title: 'Recibos de sueldo de los últimos 3 meses (si tuviste más de un trabajo)' },
    { id: 'doc4', title: 'Si fue accidente de tránsito: informe policial y seguro' },
  ];

  const FormDoc: React.FC<{ code: string; className?: string }> = ({ code, className = '' }) => (
    <svg aria-hidden="true" viewBox="0 0 120 80" className={`w-28 h-auto ${className}`} style={{ transform: 'rotate(-4deg)' }}>
      <rect x="3" y="3" width="114" height="74" rx="8" fill="#fff" stroke="#121318" strokeWidth="3" />
      <rect x="3" y="3" width="114" height="20" rx="8" fill="#2148D6" /><rect x="3" y="15" width="114" height="8" fill="#2148D6" />
      <text x="12" y="18" fontFamily="Rubik" fontWeight="700" fontSize="12" fill="#fff">{code}</text>
      <rect x="14" y="34" width="70" height="6" rx="3" fill="#121318" opacity=".25" /><rect x="14" y="48" width="50" height="6" rx="3" fill="#121318" opacity=".25" />
      <path d="M78 62c6-8 10 4 16-4s8 2 14-2" stroke="#2148D6" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <section aria-label="Encabezado" className="rounded-[28px] sm:rounded-[36px] bg-ink text-white overflow-hidden">
        <div aria-hidden="true" className="tape h-5" />
        <div className="p-6 sm:p-12 flex flex-wrap items-end justify-between gap-8">
          <div className="flex-[999_1_480px] min-w-0">
            <p className="mb-3 text-sm font-semibold text-sabra">Bituaj Leumi, con datos de btl.gov.il</p>
            <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Me lastimé<br />trabajando</h1>
            <p className="mt-4 text-lg sm:text-xl text-[#C9CCD6] max-w-[44ch]">Qué hacer, qué formularios pedir y cómo reclamar al Bituaj Leumi.</p>
          </div>
          <p className="flex-[1_1_260px] max-w-[340px] rounded-[20px] bg-mada px-5 py-4 font-bold leading-snug">Sin documentos médicos, el Bituaj Leumi te devuelve el reclamo sin tratarlo.</p>
        </div>
      </section>

      <section aria-labelledby="paso" className="flex flex-col gap-5">
        <h2 id="paso" className="dsp text-[clamp(2.6rem,6vw,5.75rem)]">¿Qué te pasó?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Tipo de lesión">
          {([['accident', 'Un accidente', 'Un golpe, una caída o un corte'], ['repetitive', 'Esfuerzo repetido', 'Un dolor que apareció con el tiempo']] as const).map(([id, label, hint]) => (
            <button key={id} type="button" onClick={() => setSelectedInjuryType(id)} aria-pressed={selectedInjuryType === id} className={`text-left rounded-[24px] px-6 py-4 transition ${selectedInjuryType === id ? 'bg-mar text-white' : 'bg-niebla hover:bg-[#E2E5EE]'}`}>
              <span className="dsp block text-[2.2rem]">{label}</span>
              <span className={`block text-[15px] ${selectedInjuryType === id ? 'text-[#DCE3FF]' : 'text-gris'}`}>{hint}</span>
            </button>
          ))}
        </div>
        <ol aria-live="polite" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {steps.map((st) => (
            <li key={st.num} className={`rounded-[24px] p-5 sm:p-6 flex flex-col gap-3 ${st.isFinal ? 'bg-sabra' : 'bg-niebla'}`}>
              <span className={`dsp text-5xl ${st.isFinal ? '' : 'text-mar'}`}>{st.isFinal ? '12 meses' : st.num}</span>
              {selectedInjuryType === 'accident' && st.num === 1 && <FormDoc code="BL 250" />}
              {st.isFinal && <FormDoc code="BL 211" />}
              <h3 className="text-lg font-bold leading-snug">{st.title}</h3>
              <p className={`text-[15px] leading-snug ${st.isFinal ? '' : 'text-gris'}`}>{st.desc}</p>
            </li>
          ))}
        </ol>
        {isDetailOpen && (
          <div className="rounded-[20px] bg-white p-5 text-[15px] leading-relaxed space-y-2">
            <p className="font-bold">Cuánto te pagan (Dmei Pgiá):</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Bituaj Leumi paga el 75% de tu sueldo promedio de los 3 meses previos, con un tope diario.</li>
              <li>Se paga desde el día siguiente al accidente, hasta 91 días (13 semanas).</li>
              <li>Los primeros 12 días los paga tu empleador, y Bituaj Leumi se los devuelve.</li>
              <li>También cubre el accidente en el camino directo entre tu casa y el trabajo.</li>
              <li>Esfuerzo repetido: las Kupot no dan el certificado de accidentado laboral por enfermedades. El reclamo se analiza con los documentos médicos que unen el problema con tu trabajo.</li>
              <li>Si eres independiente, usas el formulario BL 283 en lugar del BL 250.</li>
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gris">
          <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-verde shrink-0" aria-hidden="true" />Fuente: Bituaj Leumi · btl.gov.il · revisado nov 2026</span>
          <button type="button" onClick={() => setIsDetailOpen(!isDetailOpen)} aria-expanded={isDetailOpen} className="min-h-[44px] px-4 rounded-full bg-niebla text-ink font-semibold">{isDetailOpen ? 'Menos detalle' : 'Cuánto te pagan'}</button>
        </div>
      </section>

      <div className="flex flex-wrap gap-5 sm:gap-7">
        <section aria-labelledby="frase" className="flex-[1_1_340px] rounded-[28px] sm:rounded-[36px] bg-lavanda p-6 sm:p-9">
          <h2 id="frase" className="dsp text-[clamp(2.4rem,5vw,4rem)]">La frase para el médico{selectedInjuryType === 'repetitive' ? ' de familia' : ''}</h2>
          <p className="mt-2 mb-5">Muéstrasela o mándala por WhatsApp.</p>
          <div className="bubble p-5">
            <p dir="rtl" lang="he" className="text-xl sm:text-2xl font-semibold leading-snug">{activePhrase.hebrew}</p>
            <p className="mt-3 text-[15px] text-gris">{activePhrase.spanish}</p>
          </div>
          <button type="button" onClick={handleCopyPhrase} className="mt-5 min-h-[48px] px-6 inline-flex items-center gap-2 rounded-full bg-ink text-white font-bold">
            {copiedPhrase ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            {copiedPhrase ? 'Copiado' : 'Copiar en hebreo'}
          </button>
        </section>
        <section aria-labelledby="papeles" className="flex-[1_1_400px] rounded-[28px] sm:rounded-[36px] bg-menta p-6 sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <h2 id="papeles" className="dsp text-[clamp(2.4rem,5vw,4rem)]">Papeles para reclamar</h2>
            <span className="shrink-0 rounded-full bg-white px-4 py-1.5 font-bold" aria-live="polite">{completedCount} de 4 listos</span>
          </div>
          <ul className="flex flex-col gap-2.5">
            {documents.map((doc) => {
              const on = !!checkedDocs[doc.id];
              return (
                <li key={doc.id}>
                  <label className="min-h-[52px] rounded-[16px] bg-white px-4 py-3 flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" checked={on} onChange={() => toggleDoc(doc.id)} className="mt-0.5 w-5 h-5 shrink-0 accent-[#121318]" />
                    <span className={`text-[15px] leading-snug ${on ? 'line-through text-gris' : ''}`}>{doc.title}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
};
export default BituajLeumiGuide;
