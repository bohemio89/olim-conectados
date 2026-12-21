import React from 'react';

// Piezas compartidas del rediseño 2026.

export type Tone = 'mar' | 'sabra' | 'menta' | 'lavanda' | 'niebla' | 'ink' | 'mada' | 'rosa' | 'blanco';

export const TONE: Record<Tone, { bg: string; fg: string; sub: string; chip: string }> = {
  mar: { bg: 'bg-mar', fg: 'text-white', sub: 'text-[#DCE3FF]', chip: 'bg-white/15 text-white' },
  sabra: { bg: 'bg-sabra', fg: 'text-ink', sub: 'text-[#5C4100]', chip: 'bg-white text-ink' },
  menta: { bg: 'bg-menta', fg: 'text-ink', sub: 'text-[#136B45]', chip: 'bg-white text-ink' },
  lavanda: { bg: 'bg-lavanda', fg: 'text-ink', sub: 'text-[#4A3D9E]', chip: 'bg-white text-ink' },
  niebla: { bg: 'bg-niebla', fg: 'text-ink', sub: 'text-gris', chip: 'bg-white text-ink' },
  ink: { bg: 'bg-ink', fg: 'text-white', sub: 'text-[#C9CCD6]', chip: 'bg-white/12 text-white' },
  mada: { bg: 'bg-mada', fg: 'text-white', sub: 'text-[#FFD9DC]', chip: 'bg-white/15 text-white' },
  rosa: { bg: 'bg-[#FF4FA3]', fg: 'text-[#0E1230]', sub: 'text-[#0E1230]', chip: 'bg-[#0E1230]/15 text-[#0E1230]' },
  blanco: { bg: 'bg-white', fg: 'text-ink', sub: 'text-gris', chip: 'bg-niebla text-ink' },
};

/** Bloque redondeado de color: la unidad básica de cada página. */
export const Panel: React.FC<{
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
  as?: 'section' | 'div' | 'article' | 'aside';
  'aria-labelledby'?: string;
  'aria-label'?: string;
}> = ({ tone = 'niebla', className = '', children, as = 'section', ...rest }) => {
  const Tag = as as any;
  const t = TONE[tone];
  return (
    <Tag className={`rounded-[28px] sm:rounded-[36px] ${t.bg} ${t.fg} ${className}`} {...rest}>
      {children}
    </Tag>
  );
};

/** Encabezado de página: titular grande, bajada y un espacio a la derecha. */
export const PageHero: React.FC<{
  tone: Tone;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  aside?: React.ReactNode;
  below?: React.ReactNode;
  asideClassName?: string;
  className?: string;
}> = ({ tone, eyebrow, title, subtitle, aside, below, asideClassName = '', className = '' }) => {
  const t = TONE[tone];
  return (
    <Panel tone={tone} className={`flex flex-wrap overflow-hidden ${className}`} aria-label="Encabezado">
      <div className="flex-[999_1_520px] min-w-0 p-6 sm:p-10 lg:p-12 flex flex-col gap-7">
        <div>
          {eyebrow && <p className={`mb-3 text-sm font-semibold ${t.sub}`}>{eyebrow}</p>}
          <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)] break-words">{title}</h1>
          {subtitle && <p className={`mt-4 text-lg sm:text-xl max-w-[46ch] ${tone === 'ink' || tone === 'mar' ? t.sub : ''}`}>{subtitle}</p>}
        </div>
        {below}
      </div>
      {aside && <div className={`flex-[1_1_360px] min-w-0 ${asideClassName}`}>{aside}</div>}
    </Panel>
  );
};

/** Titular de sección con bajada opcional a la derecha. */
export const SectionTitle: React.FC<{
  id?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  kicker?: React.ReactNode;
  kickerClassName?: string;
  className?: string;
  leadClassName?: string;
}> = ({ id, title, lead, kicker, kickerClassName = 'text-gris', className = '', leadClassName = 'text-gris' }) => (
  <div className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-3 mb-7 ${className}`}>
    <div className="min-w-0">
      {kicker && <p className={`mb-2 font-semibold ${kickerClassName}`}>{kicker}</p>}
      <h2 id={id} className="dsp text-[clamp(2.6rem,6vw,5.75rem)] break-words">{title}</h2>
    </div>
    {lead && <p className={`max-w-[42ch] text-base sm:text-lg ${leadClassName}`}>{lead}</p>}
  </div>
);

/** Pastilla (filtros, etiquetas, accesos). */
export const Chip: React.FC<{
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  activeClassName?: string;
  inactiveClassName?: string;
}> = ({ active, onClick, children, className = '', activeClassName = 'bg-ink text-white', inactiveClassName = 'bg-niebla text-ink hover:bg-[#E2E5EE]' }) =>
  onClick ? (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold transition ${active ? activeClassName : inactiveClassName} ${className}`}
    >
      {children}
    </button>
  ) : (
    <span className={`inline-flex items-center min-h-[36px] px-3.5 rounded-full text-sm font-semibold ${active ? activeClassName : inactiveClassName} ${className}`}>
      {children}
    </span>
  );

/** Número grande dentro de un círculo (pasos de una secuencia). */
export const StepDot: React.FC<{ n: React.ReactNode; className?: string }> = ({ n, className = 'bg-ink text-sabra' }) => (
  <span className={`dsp shrink-0 inline-flex items-center justify-center w-14 h-14 rounded-full text-2xl border-[5px] border-white ${className}`}>{n}</span>
);

/** Línea de fuente al pie de cada página. */
export const SourceLine: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <p className={`mt-2 px-2 text-sm text-gris ${className}`}>{children}</p>
);

/** Frase en hebreo lista para copiar. */
export const HebrewPhrase: React.FC<{ he: string; es: string; tone?: Tone }> = ({ he, es }) => {
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(he);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <div>
      <div className="bubble p-5 sm:p-6">
        <p dir="rtl" lang="he" className="text-xl sm:text-2xl font-semibold leading-snug">{he}</p>
        <p className="mt-3 text-[15px] text-gris">"{es}"</p>
      </div>
      <button
        type="button"
        onClick={copy}
        className="mt-4 min-h-[48px] px-6 rounded-full bg-ink text-white font-bold"
      >
        {copied ? 'Copiado' : 'Copiar en hebreo'}
      </button>
    </div>
  );
};

/** Ciudad israelí dibujada a línea (pie del sitio). */
export const CityLine: React.FC<{ className?: string; color?: string }> = ({ className = '', color = '#2148D6' }) => (
  <svg aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none" className={className}>
    <g fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round">
      <path d="M0 118H1440" />
      <path d="M60 118V60h70v58M80 78h10M100 78h10M80 96h10M100 96h10" />
      <path d="M150 118V40h40v78M160 56h20M160 72h20M160 88h20" />
      <path d="M230 118V70h90v48M246 86h12M270 86h12M294 86h12" />
      <path d="M380 118v-58M380 60c-14-12-30-10-40-4M380 60c10-16 28-18 40-10M380 60c-4-18 4-30 16-34" />
      <path d="M460 118V30h60v88M476 46h28M476 62h28M476 78h28M476 94h28" />
      <path d="M560 118V80a40 40 0 0 1 80 0v38M600 40v-12" />
      <path d="M700 118v-92h46v92M712 42h22M712 60h22M712 78h22" />
      <path d="M800 104h150a10 10 0 0 0 10-10V72a8 8 0 0 0-8-8H808a8 8 0 0 0-8 8z M820 74h24v14h-24zM856 74h24v14h-24zM892 74h24v14h-24z" />
      <circle cx="830" cy="110" r="8" /><circle cx="930" cy="110" r="8" />
      <path d="M1010 118v-58M1010 60c-14-12-30-10-40-4M1010 60c10-16 28-18 40-10" />
      <path d="M1080 118V50h80v68M1096 66h14M1130 66h14M1096 86h14M1130 86h14" />
      <path d="M1200 118V20h36v98M1210 36h16M1210 52h16M1210 68h16M1210 84h16" />
      <path d="M1280 118V74h110v44M1300 90h70" />
    </g>
  </svg>
);
