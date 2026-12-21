import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Siren, 
  FileText, 
  Users, 
  AlertTriangle,
  ArrowRight,
  Check,
  Languages,
  ShieldCheck,
  Heart,
  Route
} from 'lucide-react';
import { GlobalSearchBar } from './GlobalSearchBar';
import { INITIAL_DOCTORS, COMMUNITY_STORES } from '../data/mockData';
import { Panel, SectionTitle } from './ui';
import { ASSISTANT_ENABLED } from '../config';

interface IndexViewProps {
  onNavigateToTab: (tabId: string) => void;
  onOpenAssistantWithQuery: (query: string) => void;
}

type AliyahType = 
  | 'Absorción directa' 
  | 'Centro de absorción' 
  | 'Ulpán en kibutz' 
  | 'Otro programa';

interface StepSummary {
  id: string;
  shortTitle: string;
}

interface StageSummary {
  id: string;
  stageNumber: number;
  name: string;
  steps: StepSummary[];
}

const STAGES_BY_TYPE: Record<AliyahType, StageSummary[]> = {
  'Absorción directa': [
    {
      id: 'stage-1',
      stageNumber: 1,
      name: 'Día 1',
      steps: [
        { id: 'aeropuerto', shortTitle: 'Aeropuerto' },
        { id: 'kupat-jolim', shortTitle: 'Kupat Jolim' }
      ]
    },
    {
      id: 'stage-2',
      stageNumber: 2,
      name: 'Primeros días',
      steps: [
        { id: 'cuenta-bancaria', shortTitle: 'Cuenta bancaria' },
        { id: 'cita-asesor', shortTitle: 'Cita con el asesor' }
      ]
    },
    {
      id: 'stage-3',
      stageNumber: 3,
      name: 'Al instalarte',
      steps: [
        { id: 'alquilar-departamento', shortTitle: 'Alquilar departamento' },
        { id: 'ulpan-cerca', shortTitle: 'Ulpán cerca de casa' }
      ]
    },
    {
      id: 'stage-4',
      stageNumber: 4,
      name: 'Primeros meses',
      steps: [
        { id: 'tofes-101', shortTitle: 'Tofes 101 al trabajar' },
        { id: 'arnona-descuento', shortTitle: 'Descuento de Arnoná' }
      ]
    },
    {
      id: 'stage-5',
      stageNumber: 5,
      name: 'Primer año',
      steps: [
        { id: 'teudat-zehut-biometrica', shortTitle: 'Teudat Zehut biométrica' },
        { id: 'licencia-conducir', shortTitle: 'Licencia de conducir' }
      ]
    }
  ],
  'Centro de absorción': [
    {
      id: 'stage-1',
      stageNumber: 1,
      name: 'Día 1',
      steps: [
        { id: 'aeropuerto', shortTitle: 'Aeropuerto' },
        { id: 'kupat-jolim', shortTitle: 'Kupat Jolim' }
      ]
    },
    {
      id: 'stage-2',
      stageNumber: 2,
      name: 'Primeros días',
      steps: [
        { id: 'cuenta-bancaria', shortTitle: 'Cuenta bancaria' },
        { id: 'cita-asesor', shortTitle: 'Cita con el asesor' }
      ]
    },
    {
      id: 'stage-3',
      stageNumber: 3,
      name: 'En el centro',
      steps: [
        { id: 'ulpan-en-centro', shortTitle: 'Ulpán en el centro' },
        { id: 'tofes-101', shortTitle: 'Tofes 101 al trabajar' }
      ]
    },
    {
      id: 'stage-4',
      stageNumber: 4,
      name: 'Antes de salir',
      steps: [
        { id: 'buscar-departamento', shortTitle: 'Buscar departamento' },
        { id: 'teudat-zehut-biometrica', shortTitle: 'Teudat Zehut biométrica' }
      ]
    },
    {
      id: 'stage-5',
      stageNumber: 5,
      name: 'Al mudarte',
      steps: [
        { id: 'direccion-arnona', shortTitle: 'Dirección y Arnoná' },
        { id: 'licencia-conducir', shortTitle: 'Licencia de conducir' }
      ]
    }
  ],
  'Ulpán en kibutz': [
    {
      id: 'stage-1',
      stageNumber: 1,
      name: 'Día 1',
      steps: [
        { id: 'aeropuerto', shortTitle: 'Aeropuerto' },
        { id: 'kupat-jolim', shortTitle: 'Kupat Jolim' }
      ]
    },
    {
      id: 'stage-2',
      stageNumber: 2,
      name: 'Primeros días',
      steps: [
        { id: 'cuenta-bancaria', shortTitle: 'Cuenta bancaria' },
        { id: 'cita-asesor', shortTitle: 'Cita con el asesor' }
      ]
    }
  ],
  'Otro programa': [
    {
      id: 'stage-1',
      stageNumber: 1,
      name: 'Día 1',
      steps: [
        { id: 'aeropuerto', shortTitle: 'Aeropuerto' },
        { id: 'kupat-jolim', shortTitle: 'Kupat Jolim' }
      ]
    },
    {
      id: 'stage-2',
      stageNumber: 2,
      name: 'Primeros días',
      steps: [
        { id: 'cuenta-bancaria', shortTitle: 'Cuenta bancaria' },
        { id: 'cita-asesor', shortTitle: 'Cita con el asesor' }
      ]
    }
  ]
};

const ALIYAH_TYPES_ORDER: AliyahType[] = [
  'Absorción directa',
  'Centro de absorción',
  'Ulpán en kibutz',
  'Otro programa'
];

export const IndexView: React.FC<IndexViewProps> = ({
  onNavigateToTab,
  onOpenAssistantWithQuery,
}) => {
  // Sincronización con localStorage idéntica a OlehChecklist
  const [aliyahType, setAliyahType] = useState<AliyahType>(() => {
    try {
      const saved = localStorage.getItem('olim_aliyah_type');
      if (
        saved === 'Absorción directa' ||
        saved === 'Centro de absorción' ||
        saved === 'Ulpán en kibutz' ||
        saved === 'Otro programa'
      ) {
        return saved;
      }
    } catch {}
    return 'Absorción directa';
  });

  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('olim_checklist_completed');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const record: Record<string, boolean> = {};
          parsed.forEach((id: string) => {
            record[id] = true;
          });
          return record;
        } else if (typeof parsed === 'object' && parsed !== null) {
          return parsed;
        }
      }
    } catch {}
    return {
      aeropuerto: true,
      'kupat-jolim': true
    };
  });

  // Escuchar cambios en localStorage si el usuario navega o actualiza en otra pestaña
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const savedType = localStorage.getItem('olim_aliyah_type');
        if (savedType && savedType in STAGES_BY_TYPE) {
          setAliyahType(savedType as AliyahType);
        }
        const savedCompleted = localStorage.getItem('olim_checklist_completed');
        if (savedCompleted) {
          const parsed = JSON.parse(savedCompleted);
          if (Array.isArray(parsed)) {
            const record: Record<string, boolean> = {};
            parsed.forEach((id: string) => {
              record[id] = true;
            });
            setCompletedSteps(record);
          }
        }
      } catch {}
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Alternar el tipo de Aliá desde el botón "Cambiar"
  const cycleAliyahType = () => {
    const currentIndex = ALIYAH_TYPES_ORDER.indexOf(aliyahType);
    const nextType = ALIYAH_TYPES_ORDER[(currentIndex + 1) % ALIYAH_TYPES_ORDER.length];
    setAliyahType(nextType);
    try {
      localStorage.setItem('olim_aliyah_type', nextType);
    } catch {}
  };

  const toggleStepCompleted = (stepId: string) => {
    setCompletedSteps(prev => {
      const updated = { ...prev, [stepId]: !prev[stepId] };
      const completedArray = Object.keys(updated).filter(k => updated[k]);
      try {
        localStorage.setItem('olim_checklist_completed', JSON.stringify(completedArray));
      } catch {}
      return updated;
    });
  };

  const currentStages = STAGES_BY_TYPE[aliyahType] || STAGES_BY_TYPE['Absorción directa'];
  const allCurrentSteps = currentStages.flatMap(s => s.steps);
  const totalSteps = allCurrentSteps.length;
  const completedCount = allCurrentSteps.filter(s => !!completedSteps[s.id]).length;

  const stageStatuses = currentStages.map((stg) => {
    const isStageComplete = stg.steps.every(step => !!completedSteps[step.id]);
    return {
      stageId: stg.id,
      isComplete: isStageComplete
    };
  });

  const firstIncompleteIndex = stageStatuses.findIndex(s => !s.isComplete);
  const activeStageIndex = firstIncompleteIndex === -1 ? currentStages.length - 1 : firstIncompleteIndex;

  const verifiedDoctors = INITIAL_DOCTORS.filter((d) => d.consultationFocus?.includes('VERIFICADO'));
  const kupaCount = (k: string) => verifiedDoctors.filter((d) => d.kupot?.includes(k as any)).length;
  const fmt = (n: number) => n.toLocaleString('es-AR');

  const frequentQuestions = [
    { question: '¿Hay médicos que hablen español en mi Kupá?', tabId: 'doctors' },
    { question: '¿Puedo ir al Miún sin derivación?', tabId: 'emergency' },
    { question: '¿Mi licencia vencida se canjea o empiezo de cero?', tabId: 'license' },
    { question: '¿Dónde compro alfajores y productos latinos?', tabId: 'community' },
    { question: '¿Cómo elijo o cambio de Kupat Jolim?', tabId: 'checklist' },
    { question: 'Me lesioné trabajando: ¿qué hago con Bituaj Leumi?', tabId: 'bituaj' },
  ];

  const go = (tab: string) => (e: React.MouseEvent) => { e.preventDefault(); onNavigateToTab(tab); };

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {/* Portada: herramienta + foto real */}
      <Panel tone="mar" className="flex flex-wrap overflow-hidden" aria-label="Portada">
        <div className="flex-[999_1_540px] min-w-0 p-6 sm:p-12 lg:p-14 flex flex-col justify-between gap-10">
          <div>
            <p className="mb-4 text-[#DCE3FF] text-base sm:text-lg">
              Para olim que llegan hablando español <span lang="he" dir="rtl" className="ml-2">ברוכים הבאים</span>
            </p>
            <h1 className="dsp text-[clamp(3.6rem,7.8vw,8rem)]">Llegaste.<br />Ahora, lo<br />que sigue.</h1>
          </div>
          <div className="max-w-[640px]">
            <p className="mb-3 font-semibold">¿Qué necesitas resolver?</p>
            <GlobalSearchBar onNavigateToTab={onNavigateToTab} onSendToChat={onOpenAssistantWithQuery} className="w-full" />
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {[
                ['doctors', 'Médico que hable español'],
                ['emergency', 'Miún sin derivación'],
                ['bureaucracy', 'Tofes 101'],
                ['license', 'Canje de licencia'],
              ].map(([tab, label]) => (
                <li key={label}>
                  <a href="#" onClick={go(tab)} className="inline-flex min-h-[44px] items-center px-4 rounded-full border-[1.5px] border-white/55 text-[15px] hover:bg-white/10">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex-[1_1_380px] relative min-h-[360px] sm:min-h-[560px]">
          <img src="/img/telaviv.webp" alt="La tayelet de Tel Aviv con palmeras, bicicletas y el mar al fondo" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute left-5 top-6 sm:left-7 sm:top-9 max-w-[290px] flex flex-col gap-3">
            <a href="#" onClick={go('doctors')} className="bubble px-4 py-3 text-[15px] leading-snug hover:-translate-y-0.5 transition">{frequentQuestions[0].question}</a>
            <a href="#" onClick={go('emergency')} className="bubble px-4 py-3 text-[15px] leading-snug ml-8 !bg-sabra hover:-translate-y-0.5 transition">{frequentQuestions[1].question}</a>
          </div>
          <p className="absolute left-5 bottom-5 sm:left-7 text-[13px] bg-ink/55 text-white px-3 py-1.5 rounded-full">Preguntas frecuentes de la comunidad</p>
        </div>
      </Panel>

      {/* Urgencias */}
      <Panel tone="mada" className="px-5 py-6 sm:px-9 sm:py-7 flex flex-wrap items-center gap-x-10 gap-y-5" aria-labelledby="urgente">
        <h2 id="urgente" className="dsp text-5xl sm:text-6xl shrink-0">¿Es urgente?</h2>
        <ul className="flex flex-wrap gap-2.5 flex-[1_1_520px]">
          {[
            ['101', 'Ambulancia', true],
            ['100', 'Policía', false],
            ['102', 'Bomberos', false],
            ['104', 'Pikud HaOref', false],
          ].map(([n, label, main]) => (
            <li key={n as string}>
              <a href={`tel:${n}`} className={`flex items-baseline gap-2.5 rounded-[18px] px-4 py-2 ${main ? 'bg-white text-mada' : 'bg-white/15'}`}>
                <span className="dsp text-4xl sm:text-5xl">{n}</span>
                <span className={`font-medium ${main ? 'text-ink' : ''}`}>{label}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="flex-[1_1_260px] max-w-[330px] text-[15px] leading-snug">
          Sin derivación de tu médico, el Miún cobra más de 1.100 ₪.{' '}
          <a href="#" onClick={go('emergency')} className="font-semibold underline underline-offset-4">Cuándo puedes ir igual</a>
        </p>
      </Panel>

      {/* Entradas por situación */}
      <section aria-labelledby="busco" className="pt-6 sm:pt-10">
        <SectionTitle id="busco" title="¿En qué andas?" lead="Elige tu situación y vas directo a lo que te sirve." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { tab: 'checklist', tag: 'Primer año', title: 'Recién llegué', text: 'Kupá, banco, Sal Klitá y Ulpán, en el orden en que te los van a pedir.', cls: 'bg-mar text-white', art: 'valija' },
            { tab: 'bureaucracy', tag: 'Trabajo', title: 'Ya trabajo', text: 'Tofes 101, días de enfermedad, accidentes y dos trabajos.', cls: 'bg-lavanda', art: 'form' },
            { tab: 'business-plan', tag: 'Negocios', title: 'Quiero emprender', text: 'Asesoría gratuita del Ministerio de Aliá para abrir tu negocio.', cls: 'bg-sabra', art: 'local' },
            { tab: 'community', tag: 'Comunidad', title: 'Busco comunidad', text: 'Comercios latinos, salidas y fiestas en todo Israel.', cls: 'bg-menta', art: 'mate' },
          ].map((p) => (
            <a key={p.tab} href="#" onClick={go(p.tab)} className={`rounded-[24px] sm:rounded-[28px] p-4 sm:p-7 min-h-[230px] sm:min-h-[300px] flex flex-col justify-between gap-5 hover:-translate-y-1 transition ${p.cls}`}>
              <span className="text-sm font-semibold">{p.tag}</span>
              <svg aria-hidden="true" viewBox="0 0 120 96" className="w-24 sm:w-28 h-auto">
                {p.art === 'valija' && (<><rect x="22" y="30" width="76" height="58" rx="12" fill="#FFC23D" /><rect x="44" y="16" width="32" height="18" rx="6" fill="none" stroke="#fff" strokeWidth="6" /><rect x="22" y="52" width="76" height="8" fill="#121318" opacity=".18" /><path d="M96 20l6-8M104 28l10-2" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>)}
                {p.art === 'form' && (<><rect x="30" y="8" width="60" height="80" rx="6" fill="#fff" /><rect x="40" y="22" width="40" height="6" rx="3" fill="#121318" /><rect x="40" y="38" width="12" height="12" rx="3" fill="#2148D6" /><path d="M42 44l3 3 6-6" stroke="#fff" strokeWidth="3" fill="none" /><rect x="56" y="41" width="24" height="6" rx="3" fill="#121318" opacity=".35" /><rect x="40" y="58" width="40" height="6" rx="3" fill="#121318" opacity=".35" /><circle cx="92" cy="74" r="16" fill="#FFC23D" /><path d="M86 74h12M92 68v12" stroke="#121318" strokeWidth="4" strokeLinecap="round" /></>)}
                {p.art === 'local' && (<><path d="M18 40l10-24h64l10 24z" fill="#E0192B" /><rect x="22" y="40" width="76" height="48" fill="#fff" /><rect x="34" y="54" width="22" height="34" fill="#2148D6" /><rect x="64" y="54" width="22" height="16" rx="2" fill="#121318" opacity=".2" /></>)}
                {p.art === 'mate' && (<><path d="M36 40h48l-6 44a8 8 0 0 1-8 7H50a8 8 0 0 1-8-7z" fill="#2148D6" /><path d="M70 40l14-30" stroke="#121318" strokeWidth="5" strokeLinecap="round" /><ellipse cx="60" cy="40" rx="24" ry="6" fill="#1E9E66" /></>)}
              </svg>
              <span>
                <span className="dsp block text-[clamp(1.4rem,7.2vw,2.8rem)]">{p.title}</span>
                <span className="block mt-2 text-[15px] leading-snug">{p.text}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Línea de Aliá */}
      <Panel tone="ink" className="p-6 sm:p-12" aria-labelledby="linea">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 mb-10">
          <div>
            <p className="mb-2 text-sabra font-semibold">
              Línea: {aliyahType.toLowerCase()}{' '}
              <button type="button" onClick={cycleAliyahType} className="ml-1 min-h-[44px] px-2 inline-flex items-center underline underline-offset-4 text-white/80 hover:text-white">Cambiar</button>
            </p>
            <h2 id="linea" className="dsp text-[clamp(2.6rem,6vw,5.75rem)]">Tu línea de Aliá</h2>
          </div>
          <p className="max-w-[44ch] text-[#C9CCD6]">
            Cada parada es una etapa de tu primer año. Vas {completedCount} de {totalSteps}. Lo que marcas se guarda en tu teléfono, nadie más lo ve.
          </p>
        </div>
        <div className="relative">
          <div aria-hidden="true" className="hidden md:block absolute left-0 right-0 top-[27px] h-2.5 rounded-full bg-[#33363F]" />
          <div aria-hidden="true" className="hidden md:block absolute left-0 top-[27px] h-2.5 rounded-full bg-sabra" style={{ width: `${Math.max(4, (activeStageIndex / Math.max(1, currentStages.length - 1)) * 100)}%` }} />
          <ol className="relative grid gap-6 md:gap-5" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))` }}>
            {currentStages.map((stg, i) => {
              const done = stageStatuses[i].isComplete;
              const here = i === activeStageIndex && !done;
              return (
                <li key={stg.id}>
                  <span className={`flex items-center justify-center w-[62px] h-[62px] rounded-full border-[6px] font-bold text-ink ${done ? 'bg-sabra border-sabra' : here ? 'bg-white border-sabra' : 'bg-ink border-[#4A4D57]'}`}>{done ? '✓' : ''}</span>
                  <p className={`mt-4 text-sm font-semibold ${done || here ? 'text-sabra' : 'text-[#8A8E99]'}`}>{here ? 'Estás acá' : `Etapa ${stg.stageNumber}`}</p>
                  <h3 className="text-xl font-bold mb-3">{stg.name}</h3>
                  <ul className="flex flex-col">
                    {stg.steps.map((st) => (
                      <li key={st.id}>
                        <button type="button" onClick={() => toggleStepCompleted(st.id)} aria-pressed={!!completedSteps[st.id]} className="flex gap-2 items-start text-left text-[15px] text-[#C9CCD6] hover:text-white min-h-[44px] py-2">
                          <span aria-hidden="true" className={completedSteps[st.id] ? 'text-sabra' : 'text-[#6B6F7B]'}>{completedSteps[st.id] ? '✓' : '○'}</span>
                          <span className={completedSteps[st.id] ? 'line-through' : ''}>{st.shortTitle}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
        <a href="#" onClick={go('checklist')} className="inline-flex mt-10 min-h-[48px] items-center px-6 rounded-full bg-white text-ink font-bold">Ver cada paso en detalle</a>
      </Panel>

      {/* Papeles */}
      <Panel tone="lavanda" className="p-6 sm:p-12" aria-labelledby="papeles">
        <SectionTitle id="papeles" title={<>Los papeles<br />que vas a usar</>} lead='Si te piden "el teudat", "la Kupá" o "el 101", acá ves cuál es y para qué sirve.' leadClassName="text-ink" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-9">
          {[
            { tab: 'checklist', title: 'Teudat Olé', text: 'Te la dan en el aeropuerto, el primer día. La vas a mostrar en casi todos los trámites.', rot: '-5deg',
              svg: (<svg viewBox="0 0 170 200" className="h-[170px] w-auto"><rect x="10" y="6" width="150" height="188" rx="10" fill="#1B3487" /><rect x="22" y="18" width="126" height="164" rx="6" fill="none" stroke="#8EA2E8" strokeWidth="2" /><text x="85" y="78" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="22" fill="#fff">תעודת עולה</text><circle cx="85" cy="118" r="22" fill="none" stroke="#FFC23D" strokeWidth="3" /><text x="85" y="166" textAnchor="middle" fontFamily="Rubik" fontSize="12" fill="#B9C6F2">Teudat Olé</text></svg>) },
            { tab: 'doctors', title: 'Tarjeta de la Kupá', text: 'Eliges tu Kupat Jolim el primer día. Con ella te atienden los médicos de tu Kupá.', rot: '4deg',
              svg: (<svg viewBox="0 0 230 150" className="h-[130px] w-auto"><rect x="4" y="4" width="222" height="142" rx="16" fill="#fff" /><rect x="4" y="4" width="222" height="44" rx="16" fill="#2148D6" /><rect x="4" y="32" width="222" height="16" fill="#2148D6" /><text x="206" y="33" textAnchor="end" fontFamily="Rubik" fontWeight="700" fontSize="18" fill="#fff">קופת חולים</text><rect x="22" y="66" width="34" height="26" rx="5" fill="#FFC23D" /><rect x="22" y="108" width="120" height="8" rx="4" fill="#121318" opacity=".7" /><rect x="22" y="124" width="80" height="8" rx="4" fill="#121318" opacity=".3" /></svg>) },
            { tab: 'bureaucracy', title: 'Tofes 101', text: 'Lo llenas al entrar a un trabajo y cada enero. Marca "olé jadash" y pagas menos impuesto.', rot: '5deg',
              svg: (<svg viewBox="0 0 170 210" className="h-[170px] w-auto"><rect x="6" y="6" width="158" height="198" rx="6" fill="#fff" /><text x="146" y="38" textAnchor="end" fontFamily="Rubik" fontWeight="700" fontSize="20" fill="#121318">טופס 101</text><rect x="22" y="56" width="126" height="6" rx="3" fill="#121318" opacity=".2" /><rect x="18" y="94" width="134" height="34" rx="6" fill="#FFC23D" /><rect x="126" y="102" width="18" height="18" rx="3" fill="#fff" stroke="#121318" strokeWidth="2" /><path d="M130 111l4 4 7-8" stroke="#121318" strokeWidth="3" fill="none" /><text x="118" y="117" textAnchor="end" fontFamily="Rubik" fontWeight="600" fontSize="14" fill="#121318">עולה חדש</text><rect x="22" y="146" width="126" height="6" rx="3" fill="#121318" opacity=".2" /><rect x="22" y="162" width="90" height="6" rx="3" fill="#121318" opacity=".2" /></svg>) },
            { tab: 'license', title: 'Licencia de conducir', text: 'Con la de tu país manejas hasta un año. Para canjearla tienes tus primeros 5 años.', rot: '-3deg',
              svg: (<svg viewBox="0 0 260 168" className="h-[130px] w-auto"><rect x="2" y="2" width="256" height="164" rx="16" fill="#FDE7EE" /><rect x="2" y="2" width="256" height="40" rx="16" fill="#D94F7A" /><rect x="2" y="26" width="256" height="16" fill="#D94F7A" /><text x="238" y="30" textAnchor="end" fontFamily="Rubik" fontWeight="700" fontSize="18" fill="#fff">רישיון נהיגה</text><rect x="20" y="58" width="62" height="78" rx="8" fill="#F3C2D2" /><rect x="96" y="62" width="120" height="9" rx="4" fill="#121318" opacity=".7" /><rect x="96" y="80" width="90" height="9" rx="4" fill="#121318" opacity=".3" /><rect x="96" y="120" width="34" height="22" rx="5" fill="#121318" /></svg>) },
          ].map((d) => (
            <a key={d.title} href="#" onClick={go(d.tab)} className="flex flex-col gap-4 group">
              <span className="h-[190px] flex items-center justify-center" style={{ transform: `rotate(${d.rot})` }} aria-hidden="true">{d.svg}</span>
              <span>
                <span className="block text-xl font-bold group-hover:underline underline-offset-4">{d.title}</span>
                <span className="block mt-1 text-[15px] text-[#3F3D56]">{d.text}</span>
              </span>
            </a>
          ))}
        </div>
      </Panel>

      {/* Médicos */}
      <section className="flex flex-wrap gap-4 sm:gap-6" aria-labelledby="medicos-home">
        <div className="flex-[1_1_480px] min-w-0 relative rounded-[28px] sm:rounded-[36px] overflow-hidden min-h-[380px] sm:min-h-[500px]">
          <img src="/img/medico.webp" alt="Un médico le explica algo a una madre y su hijo en el consultorio" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <Panel as="div" tone="menta" className="flex-[1_1_420px] min-w-0 p-6 sm:p-11 flex flex-col justify-between gap-8">
          <div>
            <h2 id="medicos-home" className="dsp text-[clamp(2.8rem,6vw,5.75rem)] mb-4">{fmt(verifiedDoctors.length)} médicos<br />en español</h2>
            <p className="text-lg max-w-[38ch]">De las cuatro Kupot. Cada uno con el link a su ficha oficial, para que confirmes dirección y horario antes de ir.</p>
          </div>
          <div>
            <p className="mb-3 font-semibold">¿De qué Kupá eres?</p>
            <div className="flex flex-wrap gap-2.5">
              {['Maccabi', 'Clalit', 'Leumit', 'Meuhedet'].map((k) => (
                <a key={k} href="#" onClick={go('doctors')} className="min-h-[48px] inline-flex items-center gap-2 px-5 rounded-full bg-white font-semibold">
                  {k} <span className="font-normal text-gris">{kupaCount(k)}</span>
                </a>
              ))}
            </div>
          </div>
        </Panel>
      </section>

      {/* Comunidad */}
      <section aria-labelledby="comunidad-home" className="pt-6 sm:pt-10">
        <SectionTitle id="comunidad-home" title={<>De la comunidad,<br />para la comunidad</>} lead="Comercios, salidas y las preguntas que más se hacen entre olim." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <a href="#" onClick={go('community')} className="md:col-span-2 relative block rounded-[28px] sm:rounded-[32px] overflow-hidden min-h-[380px] sm:min-h-[460px] text-white">
            <img src="/img/cafe.webp" alt="Mostrador de un café con gente pidiendo" className="absolute inset-0 w-full h-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink/80" />
            <span className="absolute left-6 right-6 bottom-6 sm:left-8 sm:bottom-8">
              <span className="inline-block mb-3 px-3 py-1.5 rounded-full bg-sabra text-ink text-sm font-semibold">{COMMUNITY_STORES.length} comercios</span>
              <span className="dsp block text-[clamp(2.6rem,5vw,4.5rem)]">Alfajores, yerba<br />y empanadas</span>
              <span className="block mt-2 text-[17px]">Dónde comprar productos latinos en Israel.</span>
            </span>
          </a>
          <Panel as="div" tone="mar" className="p-6 sm:p-7 flex flex-col gap-3">
            <p className="dsp text-[2.6rem] mb-1">La comunidad pregunta</p>
            {frequentQuestions.slice(2, 6).map((q, i) => (
              <a key={q.question} href="#" onClick={go(q.tabId)} className={`bubble px-4 py-3 text-[15px] leading-snug ${i % 2 ? 'self-end !bg-sabra !rounded-[22px_22px_6px_22px]' : ''} max-w-[92%]`}>
                {q.question}
              </a>
            ))}
          </Panel>
          <a href="#" onClick={go('nightlife')} className="relative block rounded-[28px] sm:rounded-[32px] overflow-hidden min-h-[300px] text-white">
            <img src="/img/amigos.webp" alt="Tres amigos sentados frente al mar al atardecer" className="absolute inset-0 w-full h-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-b from-transparent to-ink/75" />
            <span className="dsp absolute left-6 bottom-6 text-5xl">Fiestas y<br />salidas</span>
          </a>
          <Panel as="div" tone="sabra" className="md:col-span-2 p-6 sm:p-9 flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-[48ch]">
              <p className="dsp text-[2.6rem] sm:text-5xl mb-2">¿Quieres abrir tu negocio?</p>
              <p className="text-[17px]">El Ministerio de Aliá asesora gratis a olim para emprender. Información de negocios e impuestos, en español, al *2994.</p>
            </div>
            <a href="#" onClick={go('business-plan')} className="min-h-[52px] inline-flex items-center px-6 rounded-full bg-ink text-white font-bold">Ver cómo empezar</a>
          </Panel>
        </div>
      </section>
    </div>
  );
};

export default IndexView;
