import React, { useState } from 'react';
import {
  Phone,
  Copy,
  Check,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  Siren,
  Stethoscope,
  Clock,
  Hospital,
  BedDouble,
  FileText,
  Bone,
  Scissors,
  Activity,
  HardHat,
  Car,
  School,
  Moon,
  ArrowDown
} from 'lucide-react';
import { SourceBadge } from './SourceBadge';

// Fuentes: Ministerio de Salud — "Exención de pago en la guardia" (gov.il/he/service/emergency-room-payment),
// circular 21/2016, centro de información en emergencias (teléfonos 24/7 de las Kupot) y "Kol HaBriut" (call.gov.il).

type Icon = React.ComponentType<{ className?: string }>;

const KUPOT: { name: string; phone: string; color: string }[] = [
  { name: 'Clalit', phone: '*2700', color: 'bg-mar hover:bg-[#194c70]' },
  { name: 'Maccabi', phone: '*3555', color: 'bg-[#2A7050] hover:bg-[#235e43]' },
  { name: 'Meuhedet', phone: '*3833', color: 'bg-[#B85D19] hover:bg-[#9c4d13]' },
  { name: 'Leumit', phone: '*507', color: 'bg-mar hover:bg-[#5a4288]' }
];

const PATH: { n: number; q: string; icon: Icon; title: string; text: string; tag: string; tone: string; dot: string }[] = [
  {
    n: 1,
    q: '¿Hay riesgo de vida?',
    icon: Siren,
    title: 'Llama al 101 (MADA)',
    text: 'Dolor de pecho, falta de aire, desmayo, sangrado fuerte.',
    tag: 'Ambulancia',
    tone: 'bg-[#FFE3E5] border-mada',
    dot: 'bg-mada'
  },
  {
    n: 2,
    q: '¿Tu clínica está abierta?',
    icon: Stethoscope,
    title: 'Ve a tu médico de familia',
    text: 'Es el primer paso. Si hace falta, él te deriva.',
    tag: 'Sin copago',
    tone: 'bg-menta border-[#2A7050]',
    dot: 'bg-[#2A7050]'
  },
  {
    n: 3,
    q: '¿Está cerrada? (noche, Shabat, feriado)',
    icon: Clock,
    title: 'Llama al 24/7 de tu Kupá o ve a un centro de urgencias',
    text: 'Te atienden sin turno. Con derivación del médico, no pagas.',
    tag: 'Copago según tu Kupá',
    tone: 'bg-[#FFF3D1] border-sabra',
    dot: 'bg-sabra'
  },
  {
    n: 4,
    q: '¿Te mandan al hospital?',
    icon: Hospital,
    title: 'Miún (guardia) con derivación',
    text: 'Lleva la derivación (hafniá) o el Tofes 17 de tu Kupá.',
    tag: 'No pagas',
    tone: 'bg-[#E6EEF5] border-mar',
    dot: 'bg-mar'
  }
];

const FREE_CASES: { icon: Icon; text: string }[] = [
  { icon: BedDouble, text: 'Quedas internado' },
  { icon: FileText, text: 'Llevas derivación o Tofes 17' },
  { icon: Bone, text: 'Fractura nueva' },
  { icon: Scissors, text: 'Herida que necesita puntos' },
  { icon: Activity, text: 'Hombro o articulación salida' },
  { icon: HardHat, text: 'Accidente de trabajo, con el formulario 250 del empleador' },
  { icon: Car, text: 'Accidente de tránsito, con la constancia de la policía' },
  { icon: School, text: 'Alumno lastimado en la escuela, con la constancia de la escuela' }
];

const CASES: Record<string, {
  title: string;
  verdict: string;
  route: string[];
  warning: string;
}> = {
  fiebre: {
    title: 'Fiebre alta de noche, sin riesgo de vida',
    verdict: 'No vayas directo al Miún',
    route: [
      'Llama al 24/7 de tu Kupá: te dicen a dónde ir.',
      'Si te tienen que ver, ve a un centro de urgencias de tu Kupá.',
      'Si el médico ve que hace falta, te da la derivación al hospital.'
    ],
    warning: 'Sin derivación, el Miún te cobra la tarifa completa del Ministerio de Salud (más de 1.100 ₪).'
  },
  pecho: {
    title: 'Dolor de pecho o falta de aire',
    verdict: 'Urgencia: llama al 101',
    route: [
      'Llama al 101 (MADA) y di tu dirección exacta.',
      'La ambulancia te lleva al Miún.',
      'Si quedas internado, no pagas la visita al Miún.'
    ],
    warning: 'Ante un riesgo de vida, no pierdas tiempo buscando derivación: llama al 101.'
  },
  fractura: {
    title: 'Posible fractura o corte profundo',
    verdict: 'Puedes ir al Miún aunque no tengas derivación',
    route: [
      'Una fractura nueva o una herida que necesita puntos no paga el Miún.',
      'También si se te salió el hombro u otra articulación.',
      'Guarda el informe de alta y las radiografías.'
    ],
    warning: 'Si al final no era fractura ni necesitaba puntos, el Miún te puede cobrar.'
  },
  trabajo: {
    title: 'Accidente en el trabajo',
    verdict: 'Pide a tu empleador el formulario 250',
    route: [
      'Avisa a tu empleador y pídele el formulario 250 del Bituaj Leumi.',
      'En el Miún, di que fue en el trabajo: "Zo teunat avodá".',
      'Con el formulario 250 no pagas el Miún.'
    ],
    warning: 'Si en el informe no dice que fue un accidente de trabajo, puede costarte el reconocimiento del Bituaj Leumi.'
  }
};

export const EmergencyGuide: React.FC = () => {
  const [selectedCase, setSelectedCase] = useState<string>('fiebre');
  const [copiedText, setCopiedText] = useState(false);

  const hebrewPhraseForHafnia = 'אני צריך הפניה למיון כדי שהקופה תכסה את הביקור בבית החולים.';

  const handleCopy = () => {
    navigator.clipboard.writeText(hebrewPhraseForHafnia);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2200);
  };

  const DOT = ['bg-[#FF6B76]', 'bg-[#5FD69A]', 'bg-sabra', 'bg-[#BCC8F5]'];
  const c = CASES[selectedCase];

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {/* Portada roja con los teléfonos a mano */}
      <section aria-label="Encabezado" className="rounded-[28px] sm:rounded-[36px] bg-mada text-white p-6 sm:p-12 flex flex-wrap gap-8 items-start">
        <div className="flex-[999_1_420px] min-w-0">
          <p className="mb-3 text-sm font-semibold text-white/85">Salud</p>
          <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Guardia<br />y Miún</h1>
          <p className="mt-4 text-lg sm:text-xl max-w-[34ch]">A dónde ir según la urgencia, sin pagar de más.</p>
        </div>
        <ul className="flex-[1_1_320px] max-w-[460px] flex flex-col gap-2.5">
          <li>
            <a href="tel:101" className="flex items-center justify-between gap-4 rounded-[20px] bg-white text-ink px-5 py-3.5">
              <span><span className="block font-bold text-lg">Ambulancia de MADA</span><span className="block text-sm text-gris">Si hay riesgo de vida</span></span>
              <span className="dsp text-6xl text-mada">101</span>
            </a>
          </li>
          {KUPOT.map(({ name, phone }) => (
            <li key={name}>
              <a href={`tel:${phone}`} className="flex items-center justify-between gap-4 rounded-[18px] bg-white/15 hover:bg-white/25 px-5 py-3">
                <span><span className="block font-bold">{name}</span><span className="block text-sm text-white/80">Línea 24/7</span></span>
                <span className="dsp text-4xl">{phone}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* ¿A dónde voy? */}
      <section aria-labelledby="donde" className="rounded-[28px] sm:rounded-[36px] bg-ink text-white p-6 sm:p-12">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 mb-8">
          <h2 id="donde" className="dsp text-[clamp(2.6rem,6vw,5.75rem)]">¿A dónde voy?</h2>
          <p className="max-w-[40ch] text-[#C9CCD6]">Responde en orden. En la primera pregunta que digas "sí", ese es tu lugar.</p>
        </div>
        <ol className="flex flex-col gap-3">
          {PATH.map((step, i) => (
            <li key={step.n} className="rounded-[22px] bg-ink-2 p-4 sm:p-5 flex flex-wrap items-center gap-x-6 gap-y-4">
              <div className="flex items-center gap-4 flex-[1_1_260px] min-w-0">
                <span aria-hidden="true" className={`dsp shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-2xl text-ink ${DOT[i]}`}>{step.n}</span>
                <p className="text-lg sm:text-xl font-bold">{step.q}</p>
              </div>
              <div className="flex-[1_1_380px] min-w-0 rounded-[18px] bg-white text-ink p-4 flex items-start gap-3">
                <span aria-hidden="true" className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${DOT[i]}`}>Sí</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold leading-snug">{step.title}</p>
                  <p className="text-[15px] text-gris leading-snug mt-0.5">{step.text}</p>
                </div>
                <span className="hidden sm:inline-block shrink-0 self-center text-[13px] font-semibold px-3 py-1 rounded-full bg-niebla">{step.tag}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Lo que cuesta y cuándo no pagas */}
      <div className="flex flex-wrap gap-5 sm:gap-7">
        <section className="flex-[1_1_300px] rounded-[28px] sm:rounded-[36px] bg-sabra p-6 sm:p-9 flex flex-col justify-between gap-6">
          <p className="font-bold">Si vas al Miún sin derivación</p>
          <p className="dsp text-[clamp(4rem,9vw,6.5rem)]">+1.100 <span className="sh">₪</span></p>
          <p className="text-[15px]">Es la tarifa del Ministerio de Salud. Entre la 1 y las 6 de la mañana pagas solo la tarifa de ingreso (agrat miún), si la visita se justificaba.</p>
        </section>
        <section aria-labelledby="nopagas" className="flex-[2_1_480px] rounded-[28px] sm:rounded-[36px] bg-menta p-6 sm:p-9">
          <h2 id="nopagas" className="dsp text-[clamp(2.4rem,5vw,4.5rem)] mb-6">No pagas el Miún si…</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {FREE_CASES.map(({ text }) => (
              <li key={text} className="rounded-[16px] bg-white px-4 py-3 flex items-start gap-3 text-[15px] leading-snug">
                <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-verde" aria-hidden="true" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Frase y casos */}
      <div className="flex flex-wrap gap-5 sm:gap-7">
        <section aria-labelledby="frase" className="flex-[1_1_340px] rounded-[28px] sm:rounded-[36px] bg-lavanda p-6 sm:p-9">
          <h2 id="frase" className="dsp text-[clamp(2.4rem,5vw,4rem)]">La frase para pedir la derivación</h2>
          <p className="mt-2 mb-5">Muéstrasela al médico o mándala por WhatsApp.</p>
          <div className="bubble p-5">
            <p dir="rtl" lang="he" className="text-xl sm:text-2xl font-semibold leading-snug">{hebrewPhraseForHafnia}</p>
            <p className="mt-3 text-[15px] text-gris">"Necesito una derivación a la guardia para que la Kupá cubra la visita al hospital."</p>
          </div>
          <button type="button" onClick={handleCopy} className="mt-5 min-h-[48px] px-6 inline-flex items-center gap-2 rounded-full bg-ink text-white font-bold">
            {copiedText ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            {copiedText ? 'Copiado' : 'Copiar en hebreo'}
          </button>
        </section>
        <section aria-labelledby="caso" className="flex-[1_1_400px] rounded-[28px] sm:rounded-[36px] bg-niebla p-6 sm:p-9">
          <h2 id="caso" className="dsp text-[clamp(2.4rem,5vw,4rem)] mb-5">¿Cuál es tu caso?</h2>
          <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label="Elige tu caso">
            {Object.entries(CASES).map(([id, cs]) => (
              <button key={id} type="button" onClick={() => setSelectedCase(id)} aria-pressed={selectedCase === id} className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold text-left ${selectedCase === id ? 'bg-ink text-white' : 'bg-white hover:bg-[#E2E5EE]'}`}>
                {cs.title}
              </button>
            ))}
          </div>
          <div className="rounded-[22px] bg-white p-5 sm:p-6" aria-live="polite">
            <p className="dsp text-[2rem] sm:text-[2.4rem] text-mada">{c.verdict}</p>
            <ol className="mt-3 flex flex-col gap-2 list-decimal pl-5 text-[15px]">
              {c.route.map((r) => <li key={r}>{r}</li>)}
            </ol>
            <p className="mt-4 rounded-[14px] bg-[#FFF3D1] px-4 py-3 text-[15px] flex gap-2.5"><AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />{c.warning}</p>
          </div>
        </section>
      </div>

      <SourceBadge organismo="Ministerio de Salud" sitio="gov.il" fecha="revisado nov 2026" />
    </div>
  );
};

export default EmergencyGuide;
