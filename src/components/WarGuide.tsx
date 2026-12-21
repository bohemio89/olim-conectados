import { ASSISTANT_ENABLED } from '../config';
import React, { useState } from 'react';
import {
  Siren,
  Briefcase,
  School,
  Smartphone,
  MapPin,
  Phone,
  Building2,
  Footprints,
  Car,
  Shield,
  Timer,
  Package,
  Droplets,
  Flashlight,
  Cross,
  Radio,
  FileText,
  ShieldCheck,
  CircleCheck,
  CircleX,
  Info,
  Baby,
  TreePalm,
  CirclePause,
  Wallet,
  Landmark,
  ExternalLink,
  MessageCircle,
  Shuffle,
  Monitor,
  Laptop,
  CalendarDays,
  ArrowRight
} from 'lucide-react';

// Fuentes: Pikud HaOref (oref.org.il y guía de preparación en gov.il), Centro de Cartografía de Israel,
// Bituaj Leumi (tabla de desempleo 2026 y plan de jal'at "Shaagat HaAri"), Ministerio de Trabajo
// (Ley de Protección de Empleados en Emergencia), Autoridad Tributaria (instrucción 07/2026),
// Ministerio de Educación y Contralor del Estado (informe enero 2026). Respaldo: Kol Zchut.

type Icon = React.ComponentType<{ className?: string }>;
type TabId = 'alarma' | 'trabajo' | 'clases';
type SitId = 'cierre' | 'hijos' | 'vac' | 'halat' | 'desc';
type PointKind = 'ok' | 'no' | 'warn';

const LINKS = {
  oref: 'https://www.oref.org.il',
  btlGuerra: 'https://www.btl.gov.il/'
};

const POINT_STYLE: Record<PointKind, { icon: Icon; cls: string }> = {
  ok: { icon: CircleCheck, cls: 'bg-menta text-[#136B45]' },
  no: { icon: CircleX, cls: 'bg-[#FFE3E5] text-mada' },
  warn: { icon: Info, cls: 'bg-[#FFF3D1] text-[#7A4E07]' }
};

const Point: React.FC<{ kind: PointKind; children: React.ReactNode }> = ({ kind, children }) => {
  const { icon: PIcon, cls } = POINT_STYLE[kind];
  return (
    <div className="flex items-start gap-3 text-[15px] font-bold text-ink leading-snug">
      <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${cls}`}>
        <PIcon className="w-4 h-4" />
      </span>
      <span className="pt-0.5">{children}</span>
    </div>
  );
};

const Source: React.FC<{ children: React.ReactNode; border?: boolean }> = ({ children, border = true }) => (
  <div className={`flex items-center gap-2 text-sm text-gris ${border ? 'pt-4 mt-6 border-t border-ink/10' : ''}`}>
    <ShieldCheck className="w-4 h-4 text-verde shrink-0" aria-hidden="true" />
    <span>Fuente: {children}</span>
  </div>
);

const Card: React.FC<{ title: string; icon: Icon; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
  <section className={`bg-niebla rounded-[28px] sm:rounded-[36px] p-6 sm:p-9 ${className}`}>
    <h2 className="dsp text-[clamp(2.4rem,5vw,4.5rem)] text-ink">{title}</h2>
    {children}
  </section>
);

// ───────────────────────── Alarma y refugio ─────────────────────────

const WHERE: { icon: Icon; title: string; steps: string[] }[] = [
  { icon: Building2, title: 'En casa o en un edificio', steps: ['Ve al mamad, al refugio, a la escalera o a un cuarto interior.', 'Cierra puertas y ventanas.'] },
  { icon: Footprints, title: 'En la calle', steps: ['Entra al edificio o refugio más cercano.', '¿No hay? Acuéstate en el piso y cúbrete la cabeza con los brazos.'] },
  { icon: Car, title: 'Manejando', steps: ['Estaciona al costado y entra a un edificio.', '¿No hay? Sal del auto, acuéstate y cúbrete la cabeza.'] }
];

const KIT: { icon: Icon; title: string; sub: string }[] = [
  { icon: Droplets, title: 'Agua', sub: '3 L por persona por día, para 3 días' },
  { icon: Package, title: 'Comida envasada', sub: 'Latas, snacks' },
  { icon: Flashlight, title: 'Linterna y pilas', sub: 'Luz de emergencia' },
  { icon: Cross, title: 'Botiquín', sub: 'Y tus remedios' },
  { icon: Radio, title: 'Radio a pilas', sub: 'Por si se corta la luz' },
  { icon: FileText, title: 'Copias de recetas', sub: 'De tus remedios crónicos' }
];

const WHERE_TONE = ['bg-niebla', 'bg-menta', 'bg-[#FFE3E5]'];

const AlarmaTab: React.FC = () => (
  <div className="flex flex-col gap-5 sm:gap-7">
    <section aria-labelledby="alarma">
      <h2 id="alarma" className="dsp text-[clamp(2.6rem,6vw,5.75rem)]">Cuando suena la alarma</h2>
      <p className="mt-2 mb-6 text-lg">Ve al espacio protegido más cercano. Según dónde estés:</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {WHERE.map(({ icon: WIcon, title, steps }, i) => (
          <div key={title} className={`rounded-[28px] p-6 sm:p-7 ${WHERE_TONE[i]}`}>
            <span aria-hidden="true" className="w-14 h-14 rounded-[16px] bg-white text-mada flex items-center justify-center mb-6"><WIcon className="w-7 h-7" /></span>
            <h3 className="dsp text-[2rem] sm:text-[2.3rem] mb-3">{title}</h3>
            <ol className="flex flex-col gap-2">
              {steps.map((step, n) => (
                <li key={step} className="flex gap-3 text-[15px] leading-snug">
                  <span className="dsp text-xl w-4 shrink-0">{n + 1}</span>{step}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>

    <div className="flex flex-wrap gap-5 sm:gap-7">
      <section className="flex-[1_1_300px] rounded-[28px] sm:rounded-[36px] bg-sabra p-6 sm:p-9">
        <p className="dsp text-[clamp(4.5rem,10vw,7.5rem)] leading-none">10 min</p>
        <p className="mt-5 text-xl font-bold">Quédate adentro al menos 10 minutos.</p>
        <p className="mt-2 text-[15px]">Y sigue siempre lo que indique el Pikud HaOref en ese momento. Deja abierta la puerta del edificio para quien venga de afuera.</p>
      </section>
      <section aria-labelledby="tiempo" className="flex-[2_1_440px] rounded-[28px] sm:rounded-[36px] bg-mar text-white p-6 sm:p-9">
        <h2 id="tiempo" className="dsp text-[clamp(2.4rem,5vw,4.2rem)]">¿Cuánto tiempo tienes para llegar?</h2>
        <p className="mt-2 mb-6 text-[#DCE3FF]">Averígualo hoy, con calma, antes de que suene.</p>
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {['Entra a oref.org.il', 'Escribe tu dirección', 'Ves tu zona y tus segundos'].map((t, i) => (
            <li key={t} className="rounded-[18px] bg-white/12 bg-white/10 p-4">
              <span className="dsp block text-4xl text-sabra">{i + 1}</span>
              {i === 0 ? <a href={LINKS.oref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[44px] -my-2.5 font-semibold underline underline-offset-4">{t}</a> : <span className="font-semibold">{t}</span>}
            </li>
          ))}
        </ol>
        <p className="mt-5 text-[15px] text-[#DCE3FF]">Tu zona de alerta es el nombre de tu ciudad; las ciudades grandes tienen varias. ¿Dudas sobre refugios públicos? Consulta en el centro de atención de tu municipio (moked ironi).</p>
      </section>
    </div>

    <section aria-labelledby="kit" className="rounded-[28px] sm:rounded-[36px] bg-lavanda p-6 sm:p-9">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2 mb-6">
        <h2 id="kit" className="dsp text-[clamp(2.4rem,5vw,4.5rem)]">Kit para el mamad</h2>
        <p className="max-w-[36ch]">Déjalo listo en el espacio protegido.</p>
      </div>
      <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {KIT.map(({ icon: KIcon, title, sub }) => (
          <li key={title} className="rounded-[18px] bg-white p-4">
            <KIcon className="w-6 h-6 text-mar mb-3" aria-hidden="true" />
            <p className="dsp text-[1.35rem] sm:text-[1.6rem] leading-none break-words">{title}</p>
            <p className="mt-1.5 text-sm text-gris leading-snug">{sub}</p>
          </li>
        ))}
      </ul>
      <Source>Pikud HaOref · Centro de Cartografía de Israel (gov.il)</Source>
    </section>
  </div>
);

// ───────────────────────── Trabajo y sueldo ─────────────────────────

interface Situation {
  label: string;
  icon: Icon;
  tone: 'green' | 'orange' | 'red';
  headIcon: Icon;
  title: string;
  points: [PointKind, string][];
  how?: boolean;
  source: string;
}

const SITUATIONS: Record<SitId, Situation> = {
  cierre: {
    label: 'No puedo ir: orden del Pikud HaOref', icon: Building2, tone: 'green', headIcon: ShieldCheck, title: 'Estás protegido',
    points: [
      ['ok', 'No te pueden despedir por faltar por orden del Pikud HaOref.'],
      ['ok', 'No te pueden descontar vacaciones por esos días si tu zona está en emergencia declarada.'],
      ['warn', 'El sueldo de esos días depende del plan de cada guerra. En 2026 el Estado compensó a los empleadores que siguieron pagando.']
    ],
    source: 'Ley de Protección de Empleados en Emergencia (Ministerio de Trabajo) · Autoridad Tributaria · respaldo: Kol Zchut'
  },
  hijos: {
    label: 'Cerraron la escuela de mis hijos', icon: Baby, tone: 'green', headIcon: ShieldCheck, title: 'Estás protegido',
    points: [
      ['ok', 'Si tienes hijos menores de 14 años y la escuela cerró por orden del Pikud HaOref, no te pueden despedir por quedarte a cuidarlos.'],
      ['warn', 'El sueldo de esos días sigue el plan de cada guerra, igual que en el caso anterior.']
    ],
    source: 'Ley de Protección de Empleados en Emergencia (Ministerio de Trabajo)'
  },
  vac: {
    label: 'Me mandan de vacaciones', icon: TreePalm, tone: 'orange', headIcon: TreePalm, title: 'Depende de quién cerró',
    points: [
      ['ok', 'Si el Pikud HaOref cerró tu zona: no te pueden descontar vacaciones.'],
      ['warn', 'Si no la cerró y tu empleador decide mandarte: sí puede descontarlas. Si son 7 días o más, tiene que avisarte por escrito 14 días antes.'],
      ['ok', '¿No te quedan días? No pueden dejarte en negativo: o te pagan o no te mandan.']
    ],
    source: 'Ley de Vacaciones Anuales, art. 8 y 9 · Ley de Protección de Empleados en Emergencia, art. 18B · respaldo: Kol Zchut'
  },
  halat: {
    label: "Me pusieron en jal'at (sin sueldo)", icon: CirclePause, tone: 'red', headIcon: Landmark, title: 'Te paga el Bituaj Leumi, no el 100%',
    points: [
      ['warn', "Durante el jal'at no cobras sueldo: cobras el seguro de desempleo del Bituaj Leumi, que es una parte de tu sueldo."],
      ['ok', "En la guerra de 2026 bastaban 10 días de jal'at (no 30), sin perder los primeros 5 días y sin usar antes tus vacaciones."]
    ],
    how: true,
    source: "Bituaj Leumi · plan de jal'at \"Shaagat HaAri\" (marzo–mayo 2026)"
  },
  desc: {
    label: 'Me pagan menos o me descuentan', icon: Wallet, tone: 'red', headIcon: CircleX, title: 'No pueden descontar lo que quieran',
    points: [
      ['no', 'Tu empleador solo puede descontar del sueldo lo que permite la Ley de Protección del Salario.'],
      ['warn', "Si te pagan sueldo por días de jal'at, esos días no los cobras como desempleo."]
    ],
    source: 'Ley de Protección del Salario, art. 25 · Bituaj Leumi'
  }
};

const TONE = {
  green: { border: 'border-[#2A7050]', head: 'bg-menta', icon: 'bg-verde' },
  orange: { border: 'border-sabra', head: 'bg-[#FFF3D1]', icon: 'bg-sabra' },
  red: { border: 'border-mada', head: 'bg-[#FFE3E5]', icon: 'bg-mada' }
};

// Ejemplos de la tabla oficial de desempleo 2026 (28 años o más)
const PAY: [number, number, number][] = [
  [5000, 4000, 80],
  [10000, 6445, 64],
  [15000, 8002, 53],
  [20000, 9502, 48]
];

const fmt = (n: number) => n.toLocaleString('es-AR');

const TrabajoTab: React.FC<{ sit: SitId; setSit: (s: SitId) => void; onAsk: () => void }> = ({ sit, setSit, onAsk }) => {
  const S = SITUATIONS[sit];
  const tone = TONE[S.tone];
  const HeadIcon = S.headIcon;
  return (
    <div className="space-y-5">
      <Card title="¿Qué te pasó en el trabajo?" icon={Briefcase}>
        <p className="text-[15px] text-gris mt-2">Cada guerra el gobierno aprueba reglas nuevas. Aquí está lo que dice la ley y lo que rigió en la última, en 2026.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          {(Object.keys(SITUATIONS) as SitId[]).map((id) => {
            const { label, icon: SIcon } = SITUATIONS[id];
            const on = sit === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setSit(id)}
                className={`min-h-[44px] px-3.5 rounded-full border text-sm font-semibold inline-flex items-center gap-2 text-left transition cursor-pointer ${
                  on ? 'bg-ink border-ink text-white' : 'bg-white border-transparent text-ink hover:bg-slate-50'
                }`}
              >
                <SIcon className={`w-4 h-4 shrink-0 ${on ? 'text-white' : 'text-gris'}`} />
                {label}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className={`mt-4 rounded-[20px] border-2 overflow-hidden ${tone.border}`}>
          <div className={`${tone.head} px-4 sm:px-5 py-3.5 flex items-center gap-3`}>
            <span className={`w-11 h-11 rounded-xl text-white flex items-center justify-center shrink-0 ${tone.icon}`}>
              <HeadIcon className="w-5 h-5" />
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-ink leading-tight">{S.title}</h3>
          </div>
          <div className="px-4 sm:px-5 py-4 space-y-3">
            {S.points.map(([kind, text]) => (
              <Point key={text} kind={kind}>{text}</Point>
            ))}
            {S.how && (
              <div className="pt-1">
                <p className="text-sm font-bold text-ink flex items-center gap-1.5 mb-2"><Landmark className="w-4 h-4" />Cómo pedirlo</p>
                <ol className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-[#FFF3D1] rounded-[20px] p-3">
                  {['Reclamo online en btl.gov.il', 'Te inscribes en el Servicio de Empleo', 'Tu empleador informa las fechas (Formulario 100)'].map((t, i) => (
                    <li key={t} className="flex md:flex-col gap-2 md:gap-1 items-center md:items-start text-sm font-semibold text-ink leading-snug">
                      <span className="w-6 h-6 rounded-full bg-mar text-white text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                      {t}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <Source>{S.source}</Source>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5 items-start">
        <Card title="¿El desempleo es el 100%?" icon={Wallet}>
          <p className="text-[15px] text-gris mt-2">No. Cuanto más ganas, menor es el porcentaje. Ejemplos oficiales 2026, para 28 años o más:</p>
          <div className="space-y-3 mt-4">
            {PAY.map(([salary, benefit, pct]) => (
              <div key={salary} className="grid grid-cols-[84px_1fr_52px] sm:grid-cols-[110px_1fr_62px] gap-2 sm:gap-3 items-center">
                <p className="text-sm font-semibold text-ink leading-tight">
                  {fmt(salary)} ₪<span className="block text-xs font-bold text-gris">tu sueldo</span>
                </p>
                <div className="space-y-1">
                  <div className="h-3.5 rounded-full bg-white overflow-hidden"><div className="h-full rounded-full bg-[#BCC8F5]" style={{ width: `${salary / 200}%` }} /></div>
                  <div className="h-3.5 rounded-full bg-white overflow-hidden"><div className="h-full rounded-full bg-verde" style={{ width: `${benefit / 200}%` }} /></div>
                </div>
                <p className="text-xl font-bold text-[#136B45] text-right">{pct}%</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 mt-3 text-xs font-bold text-gris">
            <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded bg-[#BCC8F5] inline-block" />Sueldo bruto</span>
            <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded bg-verde inline-block" />Lo que paga el Bituaj Leumi</span>
          </div>
          <div className="mt-4 flex gap-2.5 items-start rounded-[20px] bg-[#FFF3D1] text-[#7A4E07] px-4 py-3 text-sm font-bold">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            Menores de 28 cobran un porcentaje más bajo. Tope: 550,76 ₪ por día los primeros 125 días.
          </div>
          <Source>Bituaj Leumi, tabla de desempleo 2026</Source>
        </Card>

        <Card title="¿Tu caso es distinto?" icon={MessageCircle}>
          <p className="text-[15px] text-gris mt-2 mb-4">Las reglas cambian con cada guerra. Revisa siempre la página del Bituaj Leumi.</p>
          <div className="flex flex-wrap gap-2.5">
            <a href={LINKS.btlGuerra} target="_blank" rel="noopener noreferrer" className="min-h-[44px] px-5 rounded-full bg-ink hover:bg-ink-2 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors">
              <ExternalLink className="w-4 h-4 text-sabra" />Sitio del Bituaj Leumi
            </a>
            {ASSISTANT_ENABLED && <button type="button" onClick={onAsk} className="min-h-[44px] px-5 rounded-full bg-white border border-transparent hover:bg-slate-50 text-ink font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer">
              <MessageCircle className="w-4 h-4 text-mar" />Preguntar al asistente
            </button>}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ───────────────────────── Clases ─────────────────────────

const LEVELS: { icon: Icon; title: string; text: string; tag: string; box: string; dot: string; tagText: string }[] = [
  { icon: School, title: 'Clases normales', text: 'Todos van a la escuela.', tag: 'Actividad completa', box: 'bg-menta border-[#2A7050]', dot: 'bg-verde', tagText: 'text-[#136B45]' },
  { icon: Shuffle, title: 'Clases mixtas', text: 'Presencial solo donde se llega al refugio a tiempo. El resto, a distancia.', tag: 'Actividad parcial', box: 'bg-[#FFF3D1] border-[#7A4E07]', dot: 'bg-[#7A4E07]', tagText: 'text-[#7A4E07]' },
  { icon: Monitor, title: 'Solo a distancia', text: 'No hay clases presenciales. Se estudia desde casa.', tag: 'Actividad limitada', box: 'bg-[#FFE3E5] border-mada', dot: 'bg-mada', tagText: 'text-mada' }
];

const ClasesTab: React.FC<{ goToHijos: () => void }> = ({ goToHijos }) => (
  <div className="space-y-5">
    <Card title="¿Hay clases durante la guerra?" icon={School}>
      <p className="text-[15px] text-gris mt-2">Depende del nivel de actividad que el Pikud HaOref fija para tu zona. Puede cambiar de un día para otro.</p>
      <div className="space-y-2.5 mt-4">
        {LEVELS.map(({ icon: LIcon, title, text, tag, box, dot, tagText }) => (
          <div key={title} className={`rounded-[20px] border-l-[6px] px-3.5 sm:px-4 py-3 flex flex-wrap sm:flex-nowrap items-center gap-3 ${box}`}>
            <span className={`w-11 h-11 rounded-xl text-white flex items-center justify-center shrink-0 ${dot}`}>
              <LIcon className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-[180px]">
              <p className="text-base font-bold text-ink">{title}</p>
              <p className="text-sm font-semibold text-gris leading-snug">{text}</p>
            </div>
            <span className={`text-xs font-bold bg-white rounded-full px-3 py-1 whitespace-nowrap ml-14 sm:ml-0 ${tagText}`}>{tag}</span>
          </div>
        ))}
      </div>
    </Card>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <Card title="¿Hay clases digitales?" icon={Laptop}>
        <div className="space-y-3 mt-4">
          <Point kind="ok">Sí. La escuela pasa a clases a distancia con las mismas plataformas que usa siempre.</Point>
          <Point kind="ok">Todos los años las escuelas hacen un simulacro de clases a distancia con el Pikud HaOref.</Point>
          <Point kind="warn">¿No tienes computadora en casa? Habla con la escuela: puede prestarte un equipo o darte material impreso.</Point>
        </div>
      </Card>
      <Card title="¿Se alarga el año escolar?" icon={CalendarDays}>
        <div className="space-y-3 mt-4">
          <Point kind="warn">No hay una regla fija. Si se pierden muchos días, el distrito del Ministerio de Educación puede aprobar que algunas escuelas alarguen el año.</Point>
          <Point kind="ok">La escuela te avisa los cambios. Sigue sus mensajes y los del Ministerio de Educación.</Point>
        </div>
      </Card>
    </div>

    <section className="bg-lavanda rounded-[28px] p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-4">
      <span className="w-12 h-12 rounded-[20px] bg-mar text-white flex items-center justify-center shrink-0">
        <Briefcase className="w-6 h-6" />
      </span>
      <div className="flex-1">
        <p className="text-base sm:text-lg font-bold text-ink">¿Tienes que quedarte en casa con tus hijos?</p>
        <p className="text-sm font-semibold text-gris">Si son menores de 14 años y la escuela cerró por orden del Pikud HaOref, no te pueden despedir.</p>
      </div>
      <button type="button" onClick={goToHijos} className="self-start md:self-center min-h-[44px] px-5 rounded-full bg-ink hover:bg-ink-2 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap">
        <ArrowRight className="w-4 h-4 text-sabra" />Ver Trabajo y sueldo
      </button>
    </section>

    <Source border={false}>Ministerio de Educación (gov.il) · Contralor del Estado, informe enero 2026</Source>
  </div>
);

// ───────────────────────── Componente principal ─────────────────────────

const QUICK: { icon: Icon; title: string; sub: string; href?: string; cls: string }[] = [
  { icon: Smartphone, title: 'App del Pikud HaOref', sub: 'Alertas en tu celular', cls: 'bg-[#FFE3E5] text-mada' },
  { icon: MapPin, title: 'oref.org.il', sub: 'Tu zona y tu tiempo', href: LINKS.oref, cls: 'bg-lavanda text-mar' },
  { icon: Phone, title: '104', sub: 'Pikud HaOref', href: 'tel:104', cls: 'bg-[#E6E9F2] text-ink' }
];

const TABS: { id: TabId; icon: Icon; title: string; sub: string }[] = [
  { id: 'alarma', icon: Siren, title: 'Alarma y refugio', sub: 'Qué hacer y cómo prepararte' },
  { id: 'trabajo', icon: Briefcase, title: 'Trabajo y sueldo', sub: 'Quién paga y qué te pueden descontar' },
  { id: 'clases', icon: School, title: 'Clases', sub: 'Escuela y clases a distancia' }
];

export const WarGuide: React.FC = () => {
  const [tab, setTab] = useState<TabId>('alarma');
  const [sit, setSit] = useState<SitId>('cierre');

  const handleAskAssistant = () => {
    const assistantBtn = document.querySelector('button[aria-label="Abrir asistente de Olim Conectados"]') as HTMLButtonElement | null;
    if (assistantBtn) {
      assistantBtn.click();
    } else {
      window.history.pushState({ tabId: 'assistant' }, '', '/asistente');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const goToHijos = () => {
    setSit('hijos');
    setTab('trabajo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <section aria-label="Encabezado" className="rounded-[28px] sm:rounded-[36px] bg-ink text-white p-6 sm:p-12 flex flex-wrap gap-8 items-start">
        <div className="flex-[999_1_440px] min-w-0">
          <p className="mb-3 text-sm font-semibold text-[#FF8A93]">Con datos del Pikud HaOref y del Centro de Cartografía de Israel</p>
          <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Guerra y<br />emergencias</h1>
          <p className="mt-4 text-lg sm:text-xl text-[#C9CCD6] max-w-[44ch]">Qué hacer en una alarma, tus derechos en el trabajo y qué pasa con las clases.</p>
          <div role="tablist" aria-label="Temas de la guía" className="mt-7 flex flex-wrap gap-2">
            {TABS.map(({ id, title }) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-[44px] px-5 rounded-full text-[15px] font-semibold transition ${tab === id ? 'bg-white text-ink' : 'bg-ink-2 text-white hover:bg-[#2A2D36]'}`}>
                {title}
              </button>
            ))}
          </div>
        </div>
        <ul className="flex-[1_1_300px] max-w-[440px] flex flex-col gap-2.5">
          <li>
            <a href="tel:104" className="flex items-center justify-between gap-4 rounded-[20px] bg-mada px-5 py-3.5">
              <span><span className="block font-bold text-lg">Pikud HaOref</span><span className="block text-sm text-white/85">Comando del Frente Interno</span></span>
              <span className="dsp text-6xl">104</span>
            </a>
          </li>
          {QUICK.filter((q) => q.title !== '104').map(({ icon: QIcon, title, sub, href }) => {
            const inner = (
              <>
                <span><span className="block font-bold">{title}</span><span className="block text-sm text-[#C9CCD6]">{sub}</span></span>
                <QIcon className="w-6 h-6 text-sabra shrink-0" aria-hidden="true" />
              </>
            );
            const cls = 'flex items-center justify-between gap-4 rounded-[18px] bg-ink-2 px-5 py-3.5';
            return (
              <li key={title}>
                {href ? <a href={href} target="_blank" rel="noopener noreferrer" className={`${cls} hover:bg-[#2A2D36]`}>{inner}</a> : <div className={cls}>{inner}</div>}
              </li>
            );
          })}
        </ul>
      </section>

      {tab === 'alarma' && <AlarmaTab />}
      {tab === 'trabajo' && <TrabajoTab sit={sit} setSit={setSit} onAsk={handleAskAssistant} />}
      {tab === 'clases' && <ClasesTab goToHijos={goToHijos} />}
    </div>
  );
};
