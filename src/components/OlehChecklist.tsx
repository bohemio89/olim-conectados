import React, { useState, useEffect } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Building2,
  Calendar,
  CreditCard,
  HeartPulse,
  Landmark,
  Plane,
  FileText,
  Car,
  Home,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  Users,
  Info
} from 'lucide-react';

export type AliyahType = 
  | 'Absorción directa' 
  | 'Centro de absorción' 
  | 'Ulpán en kibutz' 
  | 'Otro programa';

export interface ChecklistStep {
  id: string;
  shortTitle: string;
  fullTitle: string;
  when: string;
  agency: string;
  instructions: string[];
  alert?: string;
  source: string;
  icon: React.ComponentType<{ className?: string }>;
  actionTabId?: string;
  linkText?: string;
}

export interface RoadmapStage {
  id: string;
  stageNumber: number;
  name: string;
  steps: ChecklistStep[];
}

interface OlehChecklistProps {
  onNavigateToTab?: (tabId: string) => void;
}

// 1. Definición completa de pasos y etapas para cada tipo de Aliá
const COMMON_STEPS: Record<string, ChecklistStep> = {
  aeropuerto: {
    id: 'aeropuerto',
    shortTitle: 'Aeropuerto',
    fullTitle: 'Llegada al Aeropuerto Ben Gurión',
    when: 'Día 1 · Ministerio de Aliá',
    agency: 'Ministerio de Aliá e Integración',
    instructions: [
      'Recibes tu Teudat Olé con tu número de identidad.',
      'Te dan una Teudat Zehut temporal que vale 3 meses.',
      'Cobras el primer pago del Sal Klitá (una parte en efectivo) y tienes un traslado gratis a tu destino.'
    ],
    source: 'Ministerio de Aliá · Autoridad de Población (gov.il) · revisado nov 2026',
    icon: Plane
  },
  'kupat-jolim': {
    id: 'kupat-jolim',
    shortTitle: 'Kupat Jolim',
    fullTitle: 'Inscripción en Kupat Jolim (Obra Social)',
    when: 'Día 1 · aeropuerto',
    agency: 'Bituaj Leumi y Ministerio de Salud',
    instructions: [
      'Te inscribes en el aeropuerto. Si ya la elegiste antes de llegar, queda esa.',
      '¿Quieres cambiarte? Puedes hacerlo hasta 2 veces en 12 meses, gratis, en la web del Bituaj Leumi o en el correo.',
      'El cambio entra el 1 de enero, marzo, mayo, julio, septiembre o noviembre. La Kupá que dejas te da un resumen de tu historia clínica.'
    ],
    alert: 'El seguro complementario (Shaban) es de cada Kupá: si te cambias, anótate al de la nueva. Hay reglas para no perder tu antigüedad.',
    source: 'Bituaj Leumi · Ministerio de Salud (gov.il) · revisado nov 2026',
    icon: HeartPulse,
    actionTabId: 'doctors',
    linkText: 'Ver directorio de médicos en español'
  },
  'cuenta-bancaria': {
    id: 'cuenta-bancaria',
    shortTitle: 'Cuenta bancaria',
    fullTitle: 'Apertura de cuenta bancaria israelí',
    when: 'Primeros días · Banco comercial',
    agency: 'Banco de Israel y Ministerio de Aliá',
    instructions: [
      'Abre una cuenta en shekels en un banco comercial local.',
      'Haz un depósito inicial de al menos 1 ₪ para activarla.',
      'Pide la constancia oficial de cuenta (Ishur Nihul Kheshbón).'
    ],
    source: 'Banco de Israel y Ministerio de Aliá · gov.il · revisado oct 2026',
    icon: CreditCard
  },
  'cita-asesor': {
    id: 'cita-asesor',
    shortTitle: 'Cita con el asesor',
    fullTitle: 'Cita con el asesor de absorción',
    when: 'Primeros días · Ministerio de Aliá',
    agency: 'Ministerio de Aliá e Integración',
    instructions: [
      'Pide turno llamando al *2994 o desde tu área personal en gov.il.',
      'Lleva la constancia del banco (Ishur Nihul Kheshbón) para cobrar los 6 pagos que faltan del Sal Klitá.',
      'Recibe la derivación oficial para inscribirte en el Ulpán de hebreo.'
    ],
    alert: 'Sin cuenta bancaria no cobras el resto del Sal Klitá.',
    source: 'Ministerio de Aliá e Integración · gov.il · revisado oct 2026',
    icon: Landmark
  },
  'tofes-101': {
    id: 'tofes-101',
    shortTitle: 'Tofes 101 al trabajar',
    fullTitle: 'Formulario 101 al ingresar a trabajar',
    when: 'Al comenzar a trabajar · Rashut HaMisim',
    agency: 'Autoridad Tributaria (Rashut HaMisim)',
    instructions: [
      'Completa el formulario 101 al incorporarte a cualquier empleo.',
      'Marca claramente que eres olé jadash.',
      'Adjunta copia de tu Teudat Olé para recibir puntos de crédito fiscal (descuento directo en el impuesto a las ganancias).'
    ],
    source: 'Autoridad Tributaria · gov.il · revisado oct 2026',
    icon: FileText,
    actionTabId: 'bureaucracy',
    linkText: 'Consultar guía de trámites y formularios'
  },
  'teudat-zehut-biometrica': {
    id: 'teudat-zehut-biometrica',
    shortTitle: 'Teudat Zehut biométrica',
    fullTitle: 'Teudat Zehut biométrica definitiva',
    when: 'Primeros 3 meses · Autoridad de Población',
    agency: 'Autoridad de Población e Inmigración',
    instructions: [
      'Pide turno en GoVisit, en una oficina de la Autoridad de Población (Misrad HaPnim).',
      'Hazlo antes de que venza la Teudat Zehut temporal: dura solo 3 meses.',
      'La primera es gratis. Te la llevan a tu dirección.'
    ],
    alert: 'Lleva tu pasaporte extranjero y tu Teudat Olé.',
    source: 'Autoridad de Población e Inmigración (gov.il) · revisado nov 2026',
    icon: Landmark
  },
  'licencia-conducir': {
    id: 'licencia-conducir',
    shortTitle: 'Licencia de conducir',
    fullTitle: 'Canje de licencia de conducir',
    when: 'Primer año · Ministerio de Transporte',
    agency: 'Ministerio de Transporte',
    instructions: [
      'Con tu licencia extranjera puedes manejar solo durante el primer año.',
      'Para seguir manejando, canjéala. El canje se puede hacer en tus primeros 5 años.',
      'En la sección Licencia de Conducir ves tu caso paso a paso.'
    ],
    source: 'Ministerio de Transporte · Kol Zchut · revisado nov 2026',
    icon: Car,
    actionTabId: 'license',
    linkText: 'Ir a Licencia de Conducir'
  }
};

// Pasos específicos para Absorción Directa
const DIRECT_STAGES: RoadmapStage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    name: 'Día 1',
    steps: [COMMON_STEPS.aeropuerto, COMMON_STEPS['kupat-jolim']]
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    name: 'Primeros días',
    steps: [COMMON_STEPS['cuenta-bancaria'], COMMON_STEPS['cita-asesor']]
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    name: 'Al instalarte',
    steps: [
      {
        id: 'alquilar-departamento',
        shortTitle: 'Alquilar departamento',
        fullTitle: 'Alquilar departamento y registrar dirección',
        when: 'Al instalarte · Vivienda',
        agency: 'Ministerio de la Vivienda y gov.il',
        instructions: [
          'Firma contrato de alquiler a tu nombre.',
          'Después actualiza tu dirección online gratis en gov.il.',
          'Guarda copia del contrato firmado para presentar en los trámites municipales.'
        ],
        source: 'Ministerio de la Vivienda y gov.il · revisado oct 2026',
        icon: Home
      },
      {
        id: 'ulpan-cerca',
        shortTitle: 'Ulpán cerca de casa',
        fullTitle: 'Inscripción al Ulpán de hebreo estatal',
        when: 'Al instalarte · Ministerio de Aliá',
        agency: 'Ministerio de Aliá e Integración',
        instructions: [
          'Inscríbete con la derivación que te da tu asesor. Es gratis.',
          'Ulpán de mañana: unos 5 meses, 5 días por semana. De noche: hasta 10 meses.',
          'Tienes 18 meses desde la Aliá para empezarlo. Después puedes seguir con vouchers para Ulpanim privados.'
        ],
        alert: 'No dejes pasar los 18 meses: después pierdes el Ulpán gratis.',
        source: 'Ministerio de Aliá · Ministerio de Educación (gov.il) · revisado nov 2026',
        icon: GraduationCap,
        actionTabId: 'bureaucracy',
        linkText: 'Ver información de vouchers de Ulpán'
      }
    ]
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    name: 'Primeros meses',
    steps: [
      COMMON_STEPS['tofes-101'],
      {
        id: 'arnona-descuento',
        shortTitle: 'Descuento de Arnoná',
        fullTitle: 'Descuento del 90% en impuesto de Arnoná',
        when: 'Dentro de los primeros 24 meses · Municipio',
        agency: 'Municipalidad (Iriyá)',
        instructions: [
          'Pídelo en tu municipio, con tu contrato de alquiler y tu Teudat Olé.',
          'Aplica un 90% de descuento sobre los primeros 100 m² de la propiedad.',
          'Es válido durante 12 meses dentro de tus primeros 24 meses desde la fecha de Aliá.'
        ],
        source: 'Reglamento de descuentos de Arnoná 1993 · municipios · revisado nov 2026',
        icon: Landmark
      }
    ]
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    name: 'Primer año',
    steps: [COMMON_STEPS['teudat-zehut-biometrica'], COMMON_STEPS['licencia-conducir']]
  }
];

// Pasos específicos para Centro de Absorción
const ABSORPTION_CENTER_STAGES: RoadmapStage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    name: 'Día 1',
    steps: [COMMON_STEPS.aeropuerto, COMMON_STEPS['kupat-jolim']]
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    name: 'Primeros días',
    steps: [COMMON_STEPS['cuenta-bancaria'], COMMON_STEPS['cita-asesor']]
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    name: 'En el centro',
    steps: [
      {
        id: 'ulpan-en-centro',
        shortTitle: 'Ulpán en el centro',
        fullTitle: 'Ulpán de hebreo en el centro de absorción',
        when: 'En el centro · Ministerio de Aliá',
        agency: 'Centro de Absorción y Ministerio de Aliá',
        instructions: [
          'El cursado es directamente en las instalaciones del centro o en un edificio muy cercano.',
          'Aprende hebreo intensivo con otros olim y con apoyo del equipo de asistentes sociales.',
          'Combina el estudio con las orientaciones comunitarias y laborales.'
        ],
        source: 'Ministerio de Aliá e Integración · gov.il · revisado oct 2026',
        icon: GraduationCap
      },
      COMMON_STEPS['tofes-101']
    ]
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    name: 'Antes de salir',
    steps: [
      {
        id: 'buscar-departamento',
        shortTitle: 'Buscar departamento',
        fullTitle: 'Buscar departamento de alquiler',
        when: 'Antes de terminar la estadía en el centro',
        agency: 'Vivienda particular y municipio',
        instructions: [
          'Busca alquiler en la zona donde vas a vivir de forma definitiva.',
          'Firma el contrato a tu nombre antes de que termine tu estadía en el centro de absorción.',
          'Al mudarte, actualiza tu dirección online y pide el descuento de Arnoná en el municipio.'
        ],
        alert: 'Los 12 meses de descuento de Arnoná tienen que caer dentro de tus primeros 24.',
        source: 'Reglamento de descuentos de Arnoná 1993 · municipios · revisado nov 2026',
        icon: Home
      },
      COMMON_STEPS['teudat-zehut-biometrica']
    ]
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    name: 'Al mudarte',
    steps: [
      {
        id: 'direccion-arnona',
        shortTitle: 'Salida del centro',
        fullTitle: 'Certificado de salida, dirección y Arnoná',
        when: 'Al mudarte · Municipio y gov.il',
        agency: 'Municipalidad (Iriyá) y gov.il',
        instructions: [
          'Pide el certificado de salida del centro (ishur azivat merkaz klitá): sin él no empieza la ayuda de alquiler.',
          'Actualiza tu dirección online y gratis en gov.il.',
          'Pide el 90% de descuento de Arnoná en tu municipio, con el contrato de alquiler.'
        ],
        source: 'Reglamento de descuentos de Arnoná 1993 · municipios · revisado nov 2026',
        icon: Landmark
      },
      COMMON_STEPS['licencia-conducir']
    ]
  }
];

// Pasos para Ulpán en Kibutz y Otro Programa (solo Día 1 y Primeros días)
const SHORT_PROGRAM_STAGES: RoadmapStage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    name: 'Día 1',
    steps: [COMMON_STEPS.aeropuerto, COMMON_STEPS['kupat-jolim']]
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    name: 'Primeros días',
    steps: [COMMON_STEPS['cuenta-bancaria'], COMMON_STEPS['cita-asesor']]
  }
];

export const OlehChecklist: React.FC<OlehChecklistProps> = ({ onNavigateToTab }) => {
  // 1. Tipo de Aliá persistido en localStorage
  const [aliyahType, setAliyahType] = useState<AliyahType>(() => {
    const saved = localStorage.getItem('olim_aliyah_type');
    if (
      saved === 'Absorción directa' ||
      saved === 'Centro de absorción' ||
      saved === 'Ulpán en kibutz' ||
      saved === 'Otro programa'
    ) {
      return saved;
    }
    return 'Absorción directa';
  });

  // Guardar cambio de tipo de Aliá
  const handleSelectAliyahType = (type: AliyahType) => {
    setAliyahType(type);
    localStorage.setItem('olim_aliyah_type', type);
  };

  // 2. Pasos completados persistidos en localStorage por ID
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
    } catch {
      // Ignorar errores de parsing
    }
    return {
      aeropuerto: true,
      'kupat-jolim': true
    };
  });

  const toggleStepCompleted = (stepId: string) => {
    setCompletedSteps(prev => {
      const updated = { ...prev, [stepId]: !prev[stepId] };
      const completedArray = Object.keys(updated).filter(k => updated[k]);
      localStorage.setItem('olim_checklist_completed', JSON.stringify(completedArray));
      return updated;
    });
  };

  // 3. Etapas actuales según el tipo de Aliá
  const stages: RoadmapStage[] = (() => {
    switch (aliyahType) {
      case 'Centro de absorción':
        return ABSORPTION_CENTER_STAGES;
      case 'Ulpán en kibutz':
      case 'Otro programa':
        return SHORT_PROGRAM_STAGES;
      case 'Absorción directa':
      default:
        return DIRECT_STAGES;
    }
  })();

  // Todos los pasos planos del tipo activo
  const allCurrentSteps = stages.flatMap(s => s.steps);
  const totalSteps = allCurrentSteps.length;
  const completedCount = allCurrentSteps.filter(s => !!completedSteps[s.id]).length;

  // Paso seleccionado para la tarjeta de detalle (por defecto el primero o el primero incompleto)
  const [selectedStepId, setSelectedStepId] = useState<string>(() => {
    return 'cita-asesor';
  });

  // Asegurar que selectedStepId pertenezca a la lista activa
  useEffect(() => {
    const exists = allCurrentSteps.some(s => s.id === selectedStepId);
    if (!exists && allCurrentSteps.length > 0) {
      const firstIncomplete = allCurrentSteps.find(s => !completedSteps[s.id]);
      setSelectedStepId(firstIncomplete ? firstIncomplete.id : allCurrentSteps[0].id);
    }
  }, [aliyahType, allCurrentSteps, completedSteps, selectedStepId]);

  const activeStep = allCurrentSteps.find(s => s.id === selectedStepId) || allCurrentSteps[0];

  // Cálculo de estado por etapa:
  // Completa: todos los pasos completados
  // Actual ("Estás acá"): la PRIMERA etapa no completa
  // Futura: etapas posteriores
  const stageStatuses = stages.map((stg) => {
    const isStageComplete = stg.steps.every(step => !!completedSteps[step.id]);
    return {
      stageId: stg.id,
      isComplete: isStageComplete
    };
  });

  const currentStageIndex = stageStatuses.findIndex(s => !s.isComplete);
  // Si todas están completas, la última queda como actual o completa
  const activeStageIndex = currentStageIndex === -1 ? stages.length - 1 : currentStageIndex;

  // Subtítulo dinámico
  const roadmapSubtitle = (() => {
    switch (aliyahType) {
      case 'Centro de absorción':
        return 'Vives y estudias en el centro durante la transición. Después alquilas.';
      case 'Ulpán en kibutz':
        return 'Programa intensivo de hebreo y trabajo comunitario en un kibutz.';
      case 'Otro programa':
        return 'Programas de integración para jóvenes, estudiantes y programas específicos.';
      case 'Absorción directa':
      default:
        return 'Toca un paso para ver qué llevar. Se guarda en tu dispositivo.';
    }
  })();

  // En celular, al tocar un paso bajamos hasta su detalle
  const selectStep = (id: string) => {
    setSelectedStepId(id);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      setTimeout(() => document.getElementById('step-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  };

  const aliyahOptions: AliyahType[] = [
    'Absorción directa',
    'Centro de absorción',
    'Ulpán en kibutz',
    'Otro programa'
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {/* Portada oscura con el tipo de Aliá, el avance y la línea */}
      <section aria-label="Tu línea de Aliá" className="rounded-[28px] sm:rounded-[36px] bg-ink text-white p-6 sm:p-12">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="flex-[999_1_480px] min-w-0">
            <p className="mb-3 text-sm font-semibold text-sabra">Línea: {aliyahType.toLowerCase()}</p>
            <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Mi primer año<br />en Israel</h1>
            <p className="mt-4 text-lg sm:text-xl text-[#C9CCD6] max-w-[46ch]">Paso a paso, desde el aeropuerto hasta tu vida laboral y civil. Lo que marcas se guarda en tu teléfono.</p>
            <p className="mt-7 mb-3 font-semibold">¿Cómo hiciste la Aliá?</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de Aliá">
              {aliyahOptions.map((option) => (
                <button key={option} type="button" onClick={() => handleSelectAliyahType(option)} aria-pressed={aliyahType === option} className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold transition ${aliyahType === option ? 'bg-sabra text-ink' : 'bg-ink-2 hover:bg-[#2A2D36]'}`}>
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="dsp text-[clamp(4rem,9vw,7rem)] leading-none"><span className="text-sabra">{completedCount}</span><span className="text-[#6B6F7B]">/{totalSteps}</span></p>
            <p className="text-[#C9CCD6]">pasos hechos</p>
          </div>
        </div>

        <p className="mt-10 mb-6 text-[15px] text-[#C9CCD6]">{roadmapSubtitle}</p>
        <div className="relative">
          <div aria-hidden="true" className="hidden md:block absolute left-0 right-0 top-[27px] h-2.5 rounded-full bg-[#33363F]" />
          <div aria-hidden="true" className="hidden md:block absolute left-0 top-[27px] h-2.5 rounded-full bg-sabra" style={{ width: `${Math.max(4, (activeStageIndex / Math.max(1, stages.length - 1)) * 100)}%` }} />
          <ol className="relative grid gap-7 md:gap-5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
            {stages.map((stg, i) => {
              const done = stageStatuses[i].isComplete;
              const here = i === activeStageIndex && !done;
              return (
                <li key={stg.id}>
                  <span aria-hidden="true" className={`flex items-center justify-center w-[62px] h-[62px] rounded-full border-[6px] font-bold text-ink ${done ? 'bg-sabra border-sabra' : here ? 'bg-white border-sabra' : 'bg-ink border-[#4A4D57]'}`}>{done ? '✓' : ''}</span>
                  <p className={`mt-4 text-sm font-semibold ${done || here ? 'text-sabra' : 'text-[#8A8E99]'}`}>{done ? `Etapa ${stg.stageNumber}, completa` : here ? 'Estás acá' : `Etapa ${stg.stageNumber}`}</p>
                  <h2 className="text-xl font-bold mb-2">{stg.name}</h2>
                  <ul className="flex flex-col">
                    {stg.steps.map((st) => {
                      const checked = !!completedSteps[st.id];
                      const sel = activeStep?.id === st.id;
                      return (
                        <li key={st.id}>
                          <button type="button" onClick={() => selectStep(st.id)} aria-expanded={sel} className={`w-full min-h-[44px] py-2 flex items-start gap-2 text-left text-[15px] leading-snug rounded-lg ${sel ? 'text-white font-semibold' : 'text-[#C9CCD6] hover:text-white'}`}>
                            <span aria-hidden="true" className={`mt-0.5 ${checked ? 'text-sabra' : 'text-[#6B6F7B]'}`}>{checked ? '✓' : sel ? '●' : '○'}</span>
                            <span className={checked ? 'line-through' : sel ? 'underline underline-offset-4 decoration-sabra' : ''}>{st.shortTitle}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>

        {(aliyahType === 'Ulpán en kibutz' || aliyahType === 'Otro programa') && (
          <div className="mt-8 rounded-[20px] bg-ink-2 p-5 flex items-start gap-3.5">
            <Info className="w-6 h-6 text-sabra shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[15px] text-[#C9CCD6] leading-relaxed">
              {aliyahType === 'Ulpán en kibutz' ? (
                <><strong className="text-white block mb-1">Gestión del programa en Kibutz</strong>Los detalles de este programa los da la Agencia Judía. La vivienda, la comida, las clases intensivas de hebreo y las jornadas de trabajo comunitario se coordinan directamente con los responsables del kibutz asignado.</>
              ) : (
                <><strong className="text-white block mb-1">Canales de atención por programa</strong>Estudiantes: Administración de Estudiantes Olim del Ministerio de Aliá. Jóvenes de secundaria: programa Naalé del Ministerio de Educación.</>
              )}
            </p>
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-5 sm:gap-7 items-start">
        {/* Detalle del paso elegido */}
        {activeStep && (
          <section id="step-detail" aria-live="polite" className="scroll-mt-24 flex-[3_1_520px] min-w-0 rounded-[28px] sm:rounded-[36px] bg-[#FFF3D1] border-[3px] border-sabra p-6 sm:p-9">
            <p className="font-semibold text-[#7A4E07] mb-2">{activeStep.when}</p>
            <h2 className="dsp text-[clamp(2.4rem,5vw,4.5rem)]">{activeStep.fullTitle}</h2>
            <ol className="mt-6 flex flex-col gap-2.5">
              {activeStep.instructions.map((inst, index) => (
                <li key={index} className="rounded-[18px] bg-white px-5 py-4 flex items-start gap-4">
                  <span className="dsp text-3xl text-mar leading-none w-5 shrink-0">{index + 1}</span>
                  <span className="text-[15px] sm:text-base leading-relaxed">{inst}</span>
                </li>
              ))}
            </ol>
            {activeStep.actionTabId && onNavigateToTab && (
              <button type="button" onClick={() => onNavigateToTab(activeStep.actionTabId!)} className="mt-5 min-h-[44px] inline-flex items-center gap-2 font-bold text-mar underline underline-offset-4">
                {activeStep.linkText || 'Ver sección relacionada'}<ExternalLink className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              {activeStep.alert ? <p className="font-bold text-mada max-w-[46ch] flex items-start gap-2"><AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />{activeStep.alert}</p> : <span />}
              <button type="button" onClick={() => toggleStepCompleted(activeStep.id)} aria-pressed={!!completedSteps[activeStep.id]} className={`min-h-[52px] px-6 rounded-full font-bold inline-flex items-center gap-2 ${completedSteps[activeStep.id] ? 'bg-white text-ink' : 'bg-ink text-white'}`}>
                {completedSteps[activeStep.id] ? <><Check className="w-4 h-4" aria-hidden="true" />Hecho. Desmarcar</> : 'Marcar como hecho'}
              </button>
            </div>
            <p className="mt-6 pt-4 border-t border-ink/10 flex items-center gap-2 text-sm text-gris"><ShieldCheck className="w-4 h-4 text-verde shrink-0" aria-hidden="true" />Fuente: {activeStep.source}</p>
          </section>
        )}

        <aside className="flex-[1_1_260px] min-w-0 flex flex-col gap-4">
          <a href="tel:*2994" className="rounded-[28px] bg-mar text-white p-6 block">
            <p className="font-semibold text-[#DCE3FF]">Turnos del Ministerio de Aliá</p>
            <p className="dsp text-6xl mt-1">*2994</p>
            <p className="mt-1 text-sm text-[#DCE3FF]">O desde tu área personal en gov.il</p>
          </a>
          {aliyahType === 'Absorción directa' && (
            <div className="rounded-[28px] bg-menta p-6">
              <p className="dsp text-[2.2rem]">Ayuda de alquiler</p>
              <p className="mt-2 text-[15px]">Llega sola a tu cuenta, del mes 7 al mes 30.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
export default OlehChecklist;
