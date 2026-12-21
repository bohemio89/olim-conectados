import React, { useState } from 'react';
import { 
  Percent, 
  GraduationCap, 
  Home, 
  Calendar, 
  AlertTriangle, 
  Lightbulb, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  HeartHandshake,
  ExternalLink
} from 'lucide-react';

interface ProcedureCard {
  id: string;
  category: 'impuestos' | 'hebreo' | 'vivienda' | 'turnos';
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  steps: string[];
  alertType: 'warning' | 'tip';
  alertText: string;
  sourceType: 'official' | 'community';
  sourceText: string;
  details: {
    explanation: string;
    bulletPoints: string[];
  };
}

const PROCEDURES: ProcedureCard[] = [
  {
    id: 'tofes101',
    category: 'impuestos',
    icon: Percent,
    title: 'Tofes 101: paga menos impuesto',
    subtitle: 'Al entrar a un trabajo y cada enero',
    steps: [
      'Marca que eres olé jadash (עולה חדש)',
      'Escribe tu fecha de llegada',
      'Adjunta tu Teudat Olé'
    ],
    alertType: 'warning',
    alertText: 'Si no lo marcas, te descuentan impuesto de más.',
    sourceType: 'official',
    sourceText: 'Fuente: Autoridad Tributaria · art. 35 de la Ordenanza (gov.il) · revisado nov 2026',
    details: {
      explanation: 'Como olé tienes puntos de crédito: cada punto es un descuento directo en el impuesto de tu sueldo. Si hiciste la Aliá desde 2022, son 54 meses:',
      bulletPoints: [
        '• Meses 1 a 12: 1 punto por mes.',
        '• Meses 13 a 30: 3 puntos por mes.',
        '• Meses 31 a 42: 2 puntos por mes.',
        '• Meses 43 a 54: 1 punto por mes.',
        'Si hiciste la Aliá antes de 2022, el esquema era de 42 meses.',
        'Además, quienes hicieron la Aliá entre el 5-nov-2025 y el 31-dic-2026 tienen una exención temporal en 2026.'
      ]
    }
  },
  {
    id: 'ulpan',
    category: 'hebreo',
    icon: GraduationCap,
    title: 'Voucher para Ulpán privado',
    subtitle: 'Cuando terminaste el Ulpán inicial',
    steps: [
      'Termina el Ulpán inicial del Estado',
      'Pide el voucher en tu área personal o en el Ministerio de Aliá',
      'Estudia en un Ulpán privado de la lista oficial'
    ],
    alertType: 'warning',
    alertText: 'La carta de aprobación vale 3 meses: inscríbete antes de que venza.',
    sourceType: 'official',
    sourceText: 'Fuente: Ministerio de Aliá · Ulpanim privados (gov.il) · revisado nov 2026',
    details: {
      explanation: 'El Ministerio de Aliá te ayuda a pagar un Ulpán privado en grupos chicos (hasta 12 alumnos) y con horarios flexibles.',
      bulletPoints: [
        'Para quienes tenían 17 años o más al hacer la Aliá.',
        'Hasta 10 años desde la Aliá (15 para olim de Etiopía, Yemen y Bnei Menashe).',
        'El curso es de 150 a 200 horas, en hasta 8 meses.',
        'Los mayores de 60 no rinden examen final.',
        'El reintegro se pide hasta medio año después de terminar el curso.'
      ]
    }
  },
  {
    id: 'arnona',
    category: 'vivienda',
    icon: Home,
    title: 'Descuento de Arnoná: 90%',
    subtitle: 'Sobre 100 m², 12 meses dentro de tus primeros 24',
    steps: [
      'Pídelo en tu municipio (Iriyá)',
      'Lleva tu Teudat Olé',
      'Elige cuándo empezar: 12 meses seguidos'
    ],
    alertType: 'warning',
    alertText: 'Los 12 meses tienen que caer dentro de tus primeros 24 meses.',
    sourceType: 'official',
    sourceText: 'Fuente: Reglamento de descuentos de Arnoná 1993, art. 2(a)(6) · municipios · revisado nov 2026',
    details: {
      explanation: 'Los olim tienen 90% de descuento en el impuesto municipal (Arnoná).',
      bulletPoints: [
        'Se aplica sobre los primeros 100 m² de la vivienda.',
        'Dura 12 meses, dentro de los primeros 24 desde tu Aliá.',
        'Cada municipio te dice qué documentos llevar.'
      ]
    }
  },
  {
    id: 'govisit',
    category: 'turnos',
    icon: Calendar,
    title: 'Turnos en GoVisit',
    subtitle: 'Teudat Zehut, pasaporte, licencia',
    steps: [
      'Entra a govisit.gov.il',
      'Elige: Autoridad de Población o Ministerio de Transporte',
      'Elige oficina, día y hora'
    ],
    alertType: 'tip',
    alertText: 'Es el sistema oficial del gobierno: no pagues por turnos en otros sitios.',
    sourceType: 'official',
    sourceText: 'Fuente: Autoridad de Población e Inmigración (gov.il) · revisado nov 2026',
    details: {
      explanation: 'GoVisit es el sistema oficial para sacar turno en oficinas del gobierno.',
      bulletPoints: [
        'Sirve para la Autoridad de Población (Teudat Zehut, pasaporte) y para licencias de conducir.',
        'En algunas oficinas hay puestos digitales de autoservicio para pedir la Teudat Zehut biométrica.'
      ]
    }
  }
];

export const BureaucracyGuide: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('todos');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const filterTabs = [
    { id: 'todos', label: 'Todos' },
    { id: 'impuestos', label: 'Impuestos' },
    { id: 'hebreo', label: 'Hebreo' },
    { id: 'vivienda', label: 'Vivienda' },
    { id: 'turnos', label: 'Turnos' },
  ];

  const filteredProcedures = activeFilter === 'todos' 
    ? PROCEDURES 
    : PROCEDURES.filter(p => p.category === activeFilter);

  const toggleDetails = (id: string) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const LOOK: Record<string, { tag: string; sticker: string; card: string; sub: string; row: string; alert: string; btn: string; stickerCls: string; num: string }> = {
    tofes101: { tag: 'Impuestos', sticker: '101', card: 'bg-mar text-white', sub: 'text-[#DCE3FF]', row: 'bg-white/12 bg-white/10', alert: 'bg-sabra text-ink', btn: 'bg-white text-ink', stickerCls: 'bg-sabra text-ink', num: 'text-white' },
    ulpan: { tag: 'Hebreo', sticker: 'Voucher', card: 'bg-menta text-ink', sub: 'text-[#245A43]', row: 'bg-white', alert: 'bg-white', btn: 'bg-ink text-white', stickerCls: 'bg-ink text-white', num: 'text-ink' },
    arnona: { tag: 'Vivienda', sticker: '90%', card: 'bg-sabra text-ink', sub: 'text-ink/75', row: 'bg-white', alert: 'bg-white', btn: 'bg-ink text-white', stickerCls: 'bg-mada text-white', num: 'text-ink' },
    govisit: { tag: 'Turnos', sticker: 'Oficial', card: 'bg-ink text-white', sub: 'text-[#C9CCD6]', row: 'bg-ink-2', alert: 'bg-sabra text-ink', btn: 'bg-white text-ink', stickerCls: 'bg-menta text-ink', num: 'text-white' },
  };
  const ROT = ['-4deg', '3deg', '-3deg', '4deg'];

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <section aria-label="Encabezado" className="rounded-[28px] sm:rounded-[36px] bg-lavanda p-6 sm:p-12 flex flex-wrap items-end justify-between gap-8">
        <div className="flex-[999_1_480px] min-w-0">
          <p className="mb-3 text-sm font-semibold text-mar">Con fuentes de gov.il</p>
          <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Trámites<br />y vouchers</h1>
          <p className="mt-4 text-lg sm:text-xl max-w-[42ch]">Los papeles que te ahorran plata: impuestos, hebreo, vivienda y turnos.</p>
        </div>
        <div className="flex-[1_1_260px] max-w-[320px]">
          <p className="font-semibold mb-3">Mostrar</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar trámites">
            {filterTabs.map((tab) => (
              <button key={tab.id} type="button" onClick={() => setActiveFilter(tab.id)} aria-pressed={activeFilter === tab.id} className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold transition ${activeFilter === tab.id ? 'bg-ink text-white' : 'bg-white hover:bg-[#F4F5F9]'}`}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <ul className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-7">
        {filteredProcedures.map((proc, idx) => {
          const L = LOOK[proc.id];
          const open = !!expandedCards[proc.id];
          return (
            <li key={proc.id} className={`rounded-[28px] sm:rounded-[36px] p-6 sm:p-9 flex flex-col gap-5 ${L.card}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className={`text-sm font-semibold mb-2 ${L.sub}`}>{L.tag}</p>
                  <h2 className="dsp text-[clamp(2.4rem,4.6vw,3.8rem)] break-words">{proc.title.split(':')[0]}</h2>
                </div>
                <span aria-hidden="true" className={`dsp shrink-0 text-3xl sm:text-4xl px-4 py-2 rounded-[14px] ${L.stickerCls}`} style={{ transform: `rotate(${ROT[idx % 4]})` }}>{L.sticker}</span>
              </div>
              <p className="font-bold">{proc.title.includes(':') ? `${proc.title.split(':')[1].trim().replace(/^./, (c) => c.toUpperCase())}. ` : ''}{proc.subtitle}.</p>
              <ol className="flex flex-col gap-2">
                {proc.steps.map((st, i) => (
                  <li key={st} className={`rounded-[16px] px-4 py-3 flex items-start gap-3.5 text-[15px] ${L.row}`}>
                    <span className={`dsp text-2xl leading-none w-4 shrink-0 ${L.num}`}>{i + 1}</span>{st}
                  </li>
                ))}
              </ol>
              <p className={`rounded-[16px] px-4 py-3 font-semibold text-[15px] ${L.alert}`}>{proc.alertText}</p>
              {open && (
                <div className={`rounded-[18px] p-5 text-[15px] leading-relaxed ${L.row}`}>
                  <p>{proc.details.explanation}</p>
                  <ul className="mt-3 flex flex-col gap-1.5 list-disc pl-5">
                    {proc.details.bulletPoints.map((b) => <li key={b}>{b.replace(/^•\s*/, '')}</li>)}
                  </ul>
                </div>
              )}
              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-1">
                <p className={`text-sm max-w-[40ch] ${L.sub}`}>{proc.sourceText.replace(/^Fuente:\s*/, '')}</p>
                <button type="button" onClick={() => toggleDetails(proc.id)} aria-expanded={open} className={`min-h-[48px] px-5 rounded-full font-bold ${L.btn}`}>
                  {open ? 'Ocultar el detalle' : 'Ver el detalle'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <section className="rounded-[28px] sm:rounded-[36px] bg-sabra p-6 sm:p-9 flex flex-wrap items-center justify-between gap-5">
        <div>
          <h2 className="dsp text-[clamp(2.2rem,4.5vw,3.6rem)]">¿Prefieres ir acompañado?</h2>
          <p className="mt-1">OLEI tiene voluntarios que hablan español.</p>
        </div>
        <a href="https://olei.org.il" target="_blank" rel="noopener noreferrer" className="min-h-[52px] px-6 rounded-full bg-ink text-white font-bold inline-flex items-center gap-2">
          Contactar a OLEI<ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
};

export default BureaucracyGuide;
