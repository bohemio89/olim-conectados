import { ASSISTANT_ENABLED } from '../config';
import React, { useState } from 'react';
import { 
  Car, 
  Bike, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Check, 
  Clock, 
  Plane, 
  Flag, 
  AlertTriangle, 
  RotateCw, 
  ShieldCheck, 
  FileText, 
  Eye, 
  Calendar, 
  CreditCard, 
  BookOpen, 
  FileCheck2, 
  MapPin, 
  ExternalLink, 
  FolderCheck, 
  MessageCircle,
  Home,
  ChevronRight,
  GraduationCap,
  Repeat,
  MonitorCheck,
  ClipboardCheck,
  BadgeCheck,
  Wallet,
  Languages,
  UserCheck,
  Moon,
  Timer,
  Smartphone,
  Camera,
  Users,
  Phone,
  ArrowRight
} from 'lucide-react';

// Fuentes: Kol Zchut (canje para olim, pedido de licencia, exámenes) y gov.il
// (tasas abril 2026, guía de acompañamiento, estudio sobre la licencia por etapas).
const LINKS = {
  pedidoLicencia: 'https://www.gov.il/he/service/apply_for_new_driver_drivers_license',
  finAcompanamiento: 'https://www.gov.il/he/service/new_driver_accompaniment_period_statement',
  myVisit: 'https://govisit.gov.il'
};

const OFICINAS = {
  todas: 'Holón · Haifa (Mifratz) · Tiberíades · Afula · Netanya · Hadera · Ashkelon · Ashdod · Jerusalén (Beit Kalal y Talpiot)',
  soloAuto: 'Rejovot · Petaj Tikva · Ramat Gan'
};

type TabType = 'cero' | 'canje';

type VehicleType = 'auto' | 'moto' | 'camion';
type ValidityType = 'si' | 'no';
type ExperienceType = '5_o_mas' | 'menos_5';
type AliyahTimeType = 'menos_5' | '5_o_mas';

interface StepItem {
  id: string;
  title: string;
  desc: string;
  where: string;
  link?: string;
  icon: React.ComponentType<{ className?: string }>;
}

// ───────────────────────── Pestaña "Desde cero" ─────────────────────────

interface CeroStep {
  title: string;
  desc: string;
  where: string;
  link?: string;
  cost?: { label: string; official: boolean };
  spanish?: boolean;
  goal?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

const CERO_STEPS: CeroStep[] = [
  {
    title: 'Pedido online y examen de vista',
    desc: 'Formulario en gov.il con declaración de salud. Después, foto y examen de vista en una estación de fotos.',
    where: 'gov.il · Pedido de licencia',
    link: LINKS.pedidoLicencia,
    cost: { label: 'Foto gratis · vista paga', official: false },
    icon: FileText
  },
  {
    title: 'Estudias la teoría',
    desc: 'Señales, reglas y manejo seguro. El Ministerio recomienda rendir el teórico antes de empezar las clases.',
    where: 'Sitio del Ministerio de Transporte',
    icon: BookOpen
  },
  {
    title: 'Examen teórico',
    desc: '30 preguntas en computadora. Apruebas con 26. Vale 5 años.',
    where: 'Te avisan por SMS para anotarte',
    cost: { label: '57 ₪', official: true },
    spanish: true,
    icon: MonitorCheck
  },
  {
    title: 'Clases de manejo',
    desc: 'Mínimo 28 clases con un instructor habilitado, y su examen interno.',
    where: 'Escuela o instructor habilitado',
    cost: { label: 'Precio de cada escuela', official: false },
    icon: Car
  },
  {
    title: 'Test práctico',
    desc: 'Tu instructor pide el turno: el primero sale en 3 a 5 días.',
    where: 'Lo coordina tu instructor',
    cost: { label: '165 ₪ + uso del auto', official: true },
    icon: ClipboardCheck
  },
  {
    title: '¡Licencia de conductor nuevo!',
    desc: 'El resultado llega por SMS en 24 horas. El permiso para manejar sale en 72 horas.',
    where: 'Tu área personal en gov.il',
    goal: true,
    icon: BadgeCheck
  }
];

const COSTS: { icon: React.ComponentType<{ className?: string }>; name: string; value: string; official: boolean }[] = [
  { icon: Camera, name: 'Foto', value: 'Gratis', official: true },
  { icon: Eye, name: 'Examen de vista', value: 'Lo cobra la estación', official: false },
  { icon: MonitorCheck, name: 'Examen teórico', value: '57 ₪', official: true },
  { icon: Car, name: 'Clases (mín. 28) y examen interno', value: 'Precio de cada escuela', official: false },
  { icon: ClipboardCheck, name: 'Test práctico', value: '165 ₪ + uso del auto', official: true }
];

const costChipClass = (official: boolean) =>
  official ? 'bg-menta text-[#2A7050]' : 'bg-[#FFF3D1] text-[#7A4E07]';

const WhereChip: React.FC<{ where: string; link?: string }> = ({ where, link }) =>
  link ? (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-1 min-h-[44px] rounded-full text-xs font-semibold bg-lavanda text-mar border border-transparent hover:bg-[#EAE4F3] transition-colors"
    >
      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
      <span>{where}</span>
    </a>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-lavanda text-mar border border-transparent">
      <MapPin className="w-3.5 h-3.5 shrink-0" />
      <span>{where}</span>
    </span>
  );

const Src: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="flex items-center gap-2 text-sm text-gris"><ShieldCheck className="w-4 h-4 text-verde shrink-0" aria-hidden="true" />Fuente: {children}</p>
);

const DesdeCero: React.FC = () => (
  <div className="flex flex-col gap-5 sm:gap-7">
    {/* Las 6 paradas */}
    <section aria-labelledby="cero" className="pt-2">
      <p className="font-semibold text-gris mb-2">¿Nunca tuviste licencia?</p>
      <h2 id="cero" className="dsp text-[clamp(2.6rem,6vw,5.75rem)]">Desde cero, en 6 paradas</h2>
      <p className="inline-block mt-4 mb-8 rounded-[16px] bg-sabra px-4 py-3 font-semibold leading-snug max-w-[46ch]" style={{ transform: 'rotate(-1.5deg)' }}>
        El teórico se rinde en español. También en hebreo, inglés, ruso, francés, árabe y amárico. Lo eliges al anotarte.
      </p>
      <ol className="relative grid gap-7 md:gap-4 md:grid-cols-6">
        <div aria-hidden="true" className="hidden md:block absolute left-6 right-6 top-[22px] h-1.5 rounded-full bg-mar" />
        <div aria-hidden="true" className="md:hidden absolute top-6 bottom-6 left-[21px] w-1.5 rounded-full bg-mar" />
        {CERO_STEPS.map((step, idx) => (
          <li key={step.title} className="relative flex md:flex-col gap-4 md:gap-3">
            <span className={`dsp relative shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-2xl border-4 border-white ${step.goal ? 'bg-sabra text-ink' : 'bg-mar text-white'}`}>{idx + 1}</span>
            <div className="min-w-0">
              <h3 className="text-lg font-bold leading-snug">{step.title}</h3>
              <p className="mt-1 text-[15px] text-[#3F3D56] leading-snug">{step.desc}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {step.link ? (
                  <a href={step.link} target="_blank" rel="noopener noreferrer" className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-full bg-lavanda text-sm font-semibold">
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{step.where}
                  </a>
                ) : (
                  <span className="min-h-[36px] inline-flex items-center px-3 rounded-full bg-niebla text-sm font-semibold">{step.where}</span>
                )}
                {step.cost && <span className={`min-h-[36px] inline-flex items-center px-3 rounded-full text-sm font-semibold ${step.cost.official ? 'bg-sabra' : 'bg-niebla'}`}>{step.cost.label}</span>}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>

    {/* Cuánto sale */}
    <section aria-labelledby="costo" className="rounded-[28px] sm:rounded-[36px] bg-niebla p-6 sm:p-9">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2 mb-6">
        <h2 id="costo" className="dsp text-[clamp(2.4rem,5vw,4.5rem)]">¿Cuánto sale?</h2>
        <p className="max-w-[42ch]">Las tasas del Estado son bajas. Lo que más pesa son las clases: pide el precio antes de empezar.</p>
      </div>
      <ul className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {COSTS.map(({ icon: CIcon, name, value, official }) => (
          <li key={name} className={`rounded-[20px] p-4 ${official ? 'bg-white' : 'bg-white/60'}`}>
            <CIcon className="w-6 h-6 text-mar mb-3" aria-hidden="true" />
            <p className="font-semibold leading-snug">{name}</p>
            <p className={`mt-2 ${official ? 'dsp text-2xl sm:text-3xl' : 'text-[15px] text-gris'}`}>{value}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-gris">En números grandes, las tasas oficiales 2026. El resto varía según el lugar.</p>
    </section>

    {/* Primeros 2 años */}
    <div className="flex flex-wrap gap-5 sm:gap-7">
      <section aria-labelledby="dos" className="flex-[1_1_300px] rounded-[28px] sm:rounded-[36px] bg-mar text-white p-6 sm:p-9 flex flex-col gap-6">
        <h2 id="dos" className="dsp text-[clamp(2.6rem,5vw,4.5rem)]">Tus primeros 2 años</h2>
        <div aria-hidden="true" className="self-start rounded-[14px] bg-white border-[6px] border-mada px-6 py-3" style={{ transform: 'rotate(-3deg)' }}>
          <span dir="rtl" lang="he" className="font-sans font-bold text-4xl sm:text-5xl text-mada">נהג חדש</span>
        </div>
        <p className="text-[#DCE3FF]">Este cartel va en la luneta trasera durante los 2 años. Una infracción grave te obliga a repetir exámenes y suma 2 años más como conductor nuevo.</p>
      </section>
      <div className="flex-[2_1_480px] min-w-0 flex flex-col gap-5">
        <section className="rounded-[28px] sm:rounded-[32px] bg-niebla p-6">
          <p className="font-bold mb-3">Cómo manejas al principio</p>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_2fr] gap-2">
            <div className="rounded-[16px] bg-ink text-white p-3"><p className="font-bold">0 a 3 meses</p><p className="text-sm text-[#C9CCD6]">Con acompañante, de día y de noche</p></div>
            <div className="rounded-[16px] bg-[#3B3F8F] text-white p-3"><p className="font-bold">3 a 6 meses</p><p className="text-sm text-[#DCE3FF]">Con acompañante, de 21 a 6 h</p></div>
            <div className="rounded-[16px] bg-sabra p-3"><p className="font-bold">Hasta los 2 años</p><p className="text-sm">Con el cartel de conductor nuevo</p></div>
          </div>
          <p className="mt-3 text-sm text-gris">El acompañante es obligatorio si tienes menos de 24 años. Con menos de 21, máximo 2 pasajeros, salvo que vaya el acompañante.</p>
        </section>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-[24px] bg-lavanda p-5"><p className="dsp text-3xl">24+ o 30+</p><p className="mt-2 text-[15px]">Quién te acompaña: alguien de 24 o más con 5 años de licencia, o de 30 o más con 3 años.</p></div>
          <div className="rounded-[24px] bg-menta p-5"><p className="dsp text-3xl">50 horas</p><p className="mt-2 text-[15px]">De manejo acompañado: 20 en ciudad, 15 en ruta y 15 de noche.</p></div>
          <div className="rounded-[24px] bg-sabra p-5"><p className="dsp text-3xl">Al terminar</p><p className="mt-2 text-[15px]">Firmas la declaración de fin del acompañamiento. Sin ella no recibes la licencia definitiva.</p>
            <a href={LINKS.finAcompanamiento} target="_blank" rel="noopener noreferrer" className="mt-3 min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-full bg-white text-sm font-semibold"><ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />gov.il</a>
          </div>
        </div>
      </div>
    </div>
    <Src>Kol Zchut · Ministerio de Transporte (tasas abril 2026 y guía de acompañamiento)</Src>
  </div>
);

// ───────────────────────── Componente principal ─────────────────────────

export const DriverLicenseWizard: React.FC = () => {
  // Estado del Wizard
  const [vehicle, setVehicle] = useState<VehicleType>('auto');
  const [isValid, setIsValid] = useState<ValidityType>('si');
  const [yearsExperience, setYearsExperience] = useState<ExperienceType>('5_o_mas');
  const [aliaYears, setAliaYears] = useState<AliyahTimeType>('menos_5');
  const [tab, setTab] = useState<TabType>('cero');

  const goToCero = () => {
    setTab('cero');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Pasos del canje
  const stepTurno: StepItem = {
    id: 'turno',
    title: 'Sacas turno',
    desc: 'En GoVisit, en una oficina de licencias.',
    where: 'GoVisit · Ministerio de Transporte',
    link: LINKS.myVisit,
    icon: Calendar
  };

  const stepOficina: StepItem = {
    id: 'oficina',
    title: 'Vas a la oficina',
    desc: 'Con los papeles. Ahí pagas la tasa y te pueden pedir examen de vista.',
    where: 'Oficina de licencias habilitada',
    icon: FolderCheck
  };

  const stepPractico: StepItem = {
    id: 'practico',
    title: 'Examen práctico',
    desc: 'Tienes 2 intentos. No hay mínimo de clases.',
    where: 'Te lo indican en la oficina',
    icon: Car
  };

  const stepRenovar: StepItem = {
    id: 'renovar',
    title: 'Renuévala',
    desc: 'En tu país, antes del turno.',
    where: 'Quien emitió tu licencia, en tu país',
    icon: RotateCw
  };

  // Función para abrir el asistente de Olim Conectados
  const handleAskAssistant = () => {
    const assistantBtn = document.querySelector('button[aria-label="Abrir asistente de Olim Conectados"]') as HTMLButtonElement | null;
    if (assistantBtn) {
      assistantBtn.click();
    } else {
      window.history.pushState({ tabId: 'assistant' }, '', '/asistente');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  // EVALUACIÓN DE CASOS EN ORDEN ESTRICTO:
  let resultCase: {
    color: 'green' | 'orange' | 'red';
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    subtitle: string;
    badge: string;
    steps: StepItem[];
    showDocs: boolean;
    alertText: string;
    alertRed?: boolean;
    oficinas?: 'todas' | 'all';
    showCeroBtn?: boolean;
    showHelpBtns?: boolean;
  };

  const motoTxt = vehicle === 'moto' ? ' Vale igual para moto.' : '';

  if (vehicle === 'camion') {
    // a) Camión, colectivo o taxi
    resultCase = {
      color: 'orange',
      icon: Truck,
      title: 'Canje con examen práctico',
      subtitle: 'El canje sin examen es solo para auto y moto.',
      badge: 'Con examen práctico',
      steps: [stepTurno, stepOficina, stepPractico],
      showDocs: true,
      alertText: 'En la oficina te dicen si te piden algo más para tu categoría.',
      oficinas: 'todas'
    };
  } else if (aliaYears === '5_o_mas') {
    // b) Pasaron 5 años o más desde la Aliá
    resultCase = {
      color: 'red',
      icon: GraduationCap,
      title: 'Ya no se puede canjear',
      subtitle: 'El canje se hace solo en tus primeros 5 años en Israel.',
      badge: 'Desde cero',
      steps: [],
      showDocs: false,
      alertText: 'Pasado ese plazo, sacas la licencia israelí desde cero.',
      alertRed: true,
      showCeroBtn: true
    };
  } else if (isValid === 'no') {
    // c) Licencia vencida
    resultCase = {
      color: 'red',
      icon: RotateCw,
      title: 'Primero, renueva tu licencia',
      subtitle: 'Para el canje hay que llevar la licencia original y vigente.',
      badge: 'Primero renovar',
      steps: [stepRenovar, stepTurno, stepOficina],
      showDocs: true,
      alertText: '¿No puedes renovarla? Consulta tu caso en el Ministerio de Transporte: *5678.',
      alertRed: true,
      oficinas: 'all',
      showHelpBtns: true
    };
  } else if (yearsExperience === 'menos_5') {
    // d) Menos de 5 años con licencia
    resultCase = {
      color: 'orange',
      icon: vehicle === 'moto' ? Bike : Car,
      title: 'Canje con examen práctico',
      subtitle: `Tenías la licencia menos de 5 años al llegar.${motoTxt}`,
      badge: 'Con examen práctico',
      steps: [stepTurno, stepOficina, stepPractico],
      showDocs: true,
      alertText: 'Si no apruebas el práctico 2 veces, rindes el teórico y otro práctico.',
      oficinas: 'all'
    };
  } else {
    // e) Auto o moto, vigente, 5+ años con licencia, menos de 5 años desde la Aliá
    resultCase = {
      color: 'green',
      icon: CheckCircle2,
      title: 'Canje sin examen',
      subtitle: `Licencia vigente y con 5 años o más al llegar.${motoTxt}`,
      badge: 'Sin examen',
      steps: [stepTurno, stepOficina],
      showDocs: true,
      alertText: '',
      oficinas: 'all'
    };
  }

  // Tokens de estilo según color del caso
  const colorStyles = {
    green: {
      cardBorder: 'border-[#2A7050]',
      iconBg: 'bg-[#2A7050]',
      badgeBg: 'bg-[#2A7050]',
      circleBorder: 'border-[#2A7050]',
      circleText: 'text-[#2A7050]',
      connectorLine: 'bg-[#2A7050]'
    },
    orange: {
      cardBorder: 'border-sabra',
      iconBg: 'bg-sabra',
      badgeBg: 'bg-sabra',
      circleBorder: 'border-sabra',
      circleText: 'text-[#E8A33D]',
      connectorLine: 'bg-sabra'
    },
    red: {
      cardBorder: 'border-mada',
      iconBg: 'bg-mada',
      badgeBg: 'bg-mada',
      circleBorder: 'border-mada',
      circleText: 'text-mada',
      connectorLine: 'bg-mada'
    }
  }[resultCase.color];

  const ResultIcon = resultCase.icon;
  const isCamion = vehicle === 'camion';

  const RES = {
    green: { box: 'bg-menta', num: 'text-[#136B45]', label: 'Lo que te toca' },
    orange: { box: 'bg-sabra', num: 'text-ink', label: 'Lo que te toca' },
    red: { box: 'bg-[#FFE3E5]', num: 'text-mada', label: 'Lo que te toca' },
  }[resultCase.color];

  const Opt: React.FC<{ on: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }> = ({ on, onClick, children, disabled }) => (
    <button type="button" aria-pressed={on} onClick={onClick} disabled={disabled} className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold text-left transition ${on ? 'bg-ink text-white' : 'bg-white hover:bg-[#E2E5EE]'}`}>{children}</button>
  );

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {/* Portada amarilla con foto y la elección del caso */}
      <section aria-label="Encabezado" className="flex flex-wrap rounded-[28px] sm:rounded-[36px] overflow-hidden bg-sabra">
        <div className="flex-[999_1_520px] min-w-0 p-6 sm:p-12 flex flex-col gap-7">
          <div>
            <p className="mb-3 text-sm font-semibold">Con datos del Ministerio de Transporte</p>
            <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Tu licencia<br />en Israel</h1>
            <p className="mt-4 text-lg sm:text-xl max-w-[46ch]">Canjea la de tu país o sácala desde cero. Te decimos qué te toca según tu caso, cuánto cuesta y dónde se hace.</p>
          </div>
          <div>
            <p className="font-semibold mb-3">¿Cuál es tu caso?</p>
            <div role="tablist" aria-label="Tipo de trámite" className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-[640px]">
              {[
                { id: 'canje' as TabType, title: 'Canje', sub: 'Ya tengo licencia de otro país' },
                { id: 'cero' as TabType, title: 'Desde cero', sub: 'Nunca tuve licencia' },
              ].map(({ id, title, sub }) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`text-left rounded-[20px] px-5 py-4 transition ${tab === id ? 'bg-ink text-white' : 'bg-white hover:-translate-y-0.5'}`}>
                  <span className="dsp block text-[2.2rem]">{title}</span>
                  <span className={`block text-sm ${tab === id ? 'text-[#C9CCD6]' : 'text-gris'}`}>{sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex-[1_1_320px] relative min-h-[300px] sm:min-h-[440px]">
          <img src="/img/ruta.webp" alt="Una avenida con autos y árboles a los costados" className="absolute inset-0 w-full h-full object-cover" />
          <svg aria-hidden="true" viewBox="0 0 260 168" className="absolute right-6 bottom-8 w-[60%] max-w-[240px] drop-shadow-xl" style={{ transform: 'rotate(-8deg)' }}>
            <rect x="2" y="2" width="256" height="164" rx="16" fill="#FDE7EE" /><rect x="2" y="2" width="256" height="40" rx="16" fill="#D94F7A" /><rect x="2" y="26" width="256" height="16" fill="#D94F7A" />
            <text x="238" y="30" textAnchor="end" fontFamily="Rubik" fontWeight="700" fontSize="18" fill="#fff">רישיון נהיגה</text>
            <rect x="20" y="58" width="62" height="78" rx="8" fill="#F3C2D2" /><rect x="96" y="62" width="120" height="9" rx="4" fill="#121318" opacity=".7" /><rect x="96" y="80" width="90" height="9" rx="4" fill="#121318" opacity=".3" /><rect x="96" y="120" width="34" height="22" rx="5" fill="#121318" />
          </svg>
        </div>
      </section>

      {tab === 'cero' && <DesdeCero />}
      {tab === 'canje' && (<>
        {/* Las dos fechas */}
        <section aria-labelledby="fechas" className="rounded-[28px] sm:rounded-[36px] bg-ink text-white p-6 sm:p-12">
          <h2 id="fechas" className="dsp text-[clamp(2.6rem,6vw,5.75rem)]">Tus dos fechas clave</h2>
          <p className="mt-2 text-[#C9CCD6] max-w-[46ch]">Todo se cuenta desde el día de tu Aliá. Si se pasa el plazo, ya no hay canje.</p>
          <div className="mt-10 relative">
            <div aria-hidden="true" className="flex h-5 rounded-full overflow-hidden">
              <div className="w-[20%] bg-verde" /><div className="flex-1 bg-sabra" /><div className="w-[10%] bg-[#33363F]" />
            </div>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><p className="dsp text-4xl text-[#5FD69A]">Aliá</p><p className="text-sm text-[#C9CCD6]">Empieza a contar el día que llegas.</p></div>
              <div><p className="dsp text-4xl text-sabra">1 año</p><p className="text-sm text-[#C9CCD6]">Hasta acá manejas con tu licencia extranjera. Después necesitas la israelí.</p></div>
              <div className="sm:text-right"><p className="dsp text-4xl text-[#FF8A93]">5 años</p><p className="text-sm text-[#C9CCD6]">Último plazo para canjearla.</p></div>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap gap-5 sm:gap-7 items-start">
          {/* Tu situación */}
          <section aria-labelledby="situ" className="flex-[1_1_320px] rounded-[28px] sm:rounded-[36px] bg-niebla p-6 sm:p-9">
            <h2 id="situ" className="dsp text-[clamp(2.4rem,5vw,4rem)] mb-6">Tu situación</h2>
            <div className="flex flex-col gap-6">
              <fieldset>
                <legend className="font-bold mb-2.5">1. ¿Qué vas a manejar?</legend>
                <div className="flex flex-wrap gap-2">
                  <Opt on={vehicle === 'auto'} onClick={() => setVehicle('auto')}>Auto</Opt>
                  <Opt on={vehicle === 'moto'} onClick={() => setVehicle('moto')}>Moto</Opt>
                  <Opt on={vehicle === 'camion'} onClick={() => setVehicle('camion')}>Camión, colectivo o taxi</Opt>
                </div>
              </fieldset>
              <fieldset disabled={isCamion} className={isCamion ? 'opacity-40' : ''}>
                <legend className="font-bold mb-2.5">2. ¿Tu licencia está vigente?</legend>
                <div className="flex flex-wrap gap-2">
                  <Opt on={isValid === 'si'} onClick={() => setIsValid('si')} disabled={isCamion}>Sí, vigente</Opt>
                  <Opt on={isValid === 'no'} onClick={() => setIsValid('no')} disabled={isCamion}>No, está vencida</Opt>
                </div>
              </fieldset>
              <fieldset disabled={isCamion} className={isCamion ? 'opacity-40' : ''}>
                <legend className="font-bold mb-2.5">3. ¿Cuántos años con licencia al llegar?</legend>
                <div className="flex flex-wrap gap-2">
                  <Opt on={yearsExperience === '5_o_mas'} onClick={() => setYearsExperience('5_o_mas')} disabled={isCamion}>5 años o más</Opt>
                  <Opt on={yearsExperience === 'menos_5'} onClick={() => setYearsExperience('menos_5')} disabled={isCamion}>Menos de 5</Opt>
                </div>
              </fieldset>
              <fieldset disabled={isCamion} className={isCamion ? 'opacity-40' : ''}>
                <legend className="font-bold mb-2.5">4. ¿Cuándo hiciste la Aliá?</legend>
                <div className="flex flex-wrap gap-2">
                  <Opt on={aliaYears === 'menos_5'} onClick={() => setAliaYears('menos_5')} disabled={isCamion}>Hace menos de 5 años</Opt>
                  <Opt on={aliaYears === '5_o_mas'} onClick={() => setAliaYears('5_o_mas')} disabled={isCamion}>Hace 5 años o más</Opt>
                </div>
              </fieldset>
              <p className="text-sm text-gris">La licencia tiene que ser de antes de tu Aliá.</p>
            </div>
          </section>

          {/* Resultado */}
          <section aria-live="polite" className={`flex-[2_1_440px] min-w-0 rounded-[28px] sm:rounded-[36px] p-6 sm:p-9 flex flex-col gap-5 ${RES.box}`}>
            <div>
              <p className="font-semibold mb-1">{RES.label}</p>
              <h2 className="dsp text-[clamp(2.4rem,5vw,4.5rem)]">{resultCase.title}</h2>
              <p className="mt-1 text-[15px]">{resultCase.subtitle}</p>
            </div>
            {resultCase.steps.length > 0 && (
              <ol className="grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))` }}>
                {resultCase.steps.map((step, idx) => (
                  <li key={step.id} className="rounded-[20px] bg-white p-5">
                    <span className={`dsp block text-4xl ${RES.num}`}>{idx + 1}</span>
                    <p className="mt-2 text-lg font-bold">{step.title}</p>
                    <p className="mt-1 text-[15px] text-gris leading-snug">{step.desc}</p>
                    {step.link ? (
                      <a href={step.link} target="_blank" rel="noopener noreferrer" className="mt-3 min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-full bg-lavanda text-sm font-semibold"><ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />{step.where}</a>
                    ) : (
                      <span className="mt-3 inline-flex items-center px-3 py-1.5 rounded-full bg-niebla text-sm font-semibold">{step.where}</span>
                    )}
                  </li>
                ))}
              </ol>
            )}
            {resultCase.showDocs && (
              <div>
                <p className="font-bold mb-2.5">Lleva estos papeles</p>
                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {['Teudat Olé original', 'Tu licencia extranjera original y vigente', 'Traducción notarial, si no está en inglés'].map((d) => (
                    <li key={d} className="rounded-[16px] bg-white/70 px-4 py-3 text-[15px] flex items-start gap-2.5"><FolderCheck className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />{d}</li>
                  ))}
                </ul>
              </div>
            )}
            {resultCase.alertText && (
              <p className={`rounded-[16px] px-4 py-3 text-[15px] font-semibold flex items-start gap-2.5 ${resultCase.alertRed ? 'bg-white text-mada' : 'bg-white/70'}`}>
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />{resultCase.alertText}
              </p>
            )}
            {(resultCase.showCeroBtn || resultCase.showHelpBtns) && (
              <div className="flex flex-wrap gap-2.5">
                {resultCase.showCeroBtn && (
                  <button type="button" onClick={goToCero} className="min-h-[48px] px-6 rounded-full bg-ink text-white font-bold inline-flex items-center gap-2"><ArrowRight className="w-4 h-4 text-sabra" aria-hidden="true" />Ver el camino desde cero</button>
                )}
                {resultCase.showHelpBtns && (<>
                  <a href="tel:*5678" className="min-h-[48px] px-6 rounded-full bg-ink text-white font-bold inline-flex items-center gap-2"><Phone className="w-4 h-4 text-sabra" aria-hidden="true" />Llamar al *5678</a>
                  {ASSISTANT_ENABLED && <button type="button" onClick={handleAskAssistant} className="min-h-[48px] px-6 rounded-full bg-white font-bold inline-flex items-center gap-2"><MessageCircle className="w-4 h-4 text-mar" aria-hidden="true" />Preguntar al asistente</button>}
                </>)}
              </div>
            )}
          </section>
        </div>

        {resultCase.oficinas && (
          <section aria-labelledby="donde" className="rounded-[28px] sm:rounded-[36px] bg-lavanda p-6 sm:p-9 flex flex-wrap gap-x-12 gap-y-6">
            <h2 id="donde" className="dsp text-[clamp(2.4rem,4.5vw,3.6rem)] flex-[1_1_220px]">Dónde se hace el canje</h2>
            <div className="flex-[3_1_420px] flex flex-col gap-5">
              <div>
                <p className="font-bold mb-2.5">Todas las categorías</p>
                <ul className="flex flex-wrap gap-2">{OFICINAS.todas.split(' · ').map((o) => <li key={o} className="px-4 py-2 rounded-full bg-white text-[15px] font-semibold">{o}</li>)}</ul>
              </div>
              {resultCase.oficinas === 'all' && (
                <div>
                  <p className="font-bold mb-2.5">Solo auto</p>
                  <ul className="flex flex-wrap gap-2">{OFICINAS.soloAuto.split(' · ').map((o) => <li key={o} className="px-4 py-2 rounded-full bg-mar text-white text-[15px] font-semibold">{o}</li>)}</ul>
                </div>
              )}
            </div>
          </section>
        )}
        <Src>Ministerio de Transporte · Kol Zchut · revisado oct 2026</Src>
      </>)}
    </div>
  );
};

export default DriverLicenseWizard;
