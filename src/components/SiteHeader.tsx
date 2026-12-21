import React, { useEffect, useRef, useState } from 'react';
import { Menu, X, Search, ChevronDown } from 'lucide-react';
import { LogoSymbol } from './LogoSymbol';
import { GlobalSearchBar } from './GlobalSearchBar';

interface NavLink { tab: string; label: string; hint?: string }
interface NavGroup { label: string; tab?: string; items?: NavLink[] }

export const NAV: NavGroup[] = [
  {
    label: 'Salud',
    items: [
      { tab: 'doctors', label: 'Médicos en español', hint: 'Por Kupá, ciudad y especialidad' },
      { tab: 'emergency', label: 'Guardia y Miún', hint: 'A dónde ir sin pagar de más' },
    ],
  },
  {
    label: 'Trámites',
    items: [
      { tab: 'bureaucracy', label: 'Trámites y vouchers', hint: 'Tofes 101, Ulpán, Arnoná, GoVisit' },
      { tab: 'license', label: 'Licencia de conducir', hint: 'Canje o desde cero' },
      { tab: 'crisis-civil', label: 'Tu plata como oleh', hint: 'Sal Klitá, alquiler y Teum Mas' },
      { tab: 'bituaj', label: 'Accidente de trabajo', hint: 'Bituaj Leumi, BL 250 y 211' },
      { tab: 'sick-leave', label: 'Días de enfermedad', hint: 'Cuánto cobras si faltas' },
    ],
  },
  { label: 'Mi primer año', tab: 'checklist' },
  {
    label: 'Comunidad',
    items: [
      { tab: 'community', label: 'Comercios latinos', hint: 'Alfajores, yerba y empanadas' },
      { tab: 'nightlife', label: 'Vida nocturna', hint: 'Fiestas y salidas latinas' },
      { tab: 'business-plan', label: 'Plan de negocio', hint: 'Asesoría gratuita del Estado' },
    ],
  },
  { label: 'Guerra y emergencias', tab: 'war' },
];

const groupHas = (g: NavGroup, tab: string) => g.tab === tab || !!g.items?.some((i) => i.tab === tab);

interface Props {
  activeTab: string;
  onNavigateToTab: (tab: string) => void;
  onSendQueryToChat?: (q: string) => void;
  isLargeText: boolean;
  onToggleLargeText: () => void;
}

export const SiteHeader: React.FC<Props> = ({ activeTab, onNavigateToTab, onSendQueryToChat, isLargeText, onToggleLargeText }) => {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpenGroup(null); setMenuOpen(false); setSearchOpen(false); }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen, searchOpen]);

  const go = (tab: string) => {
    setOpenGroup(null);
    setMenuOpen(false);
    setSearchOpen(false);
    onNavigateToTab(tab);
  };

  const Logo = (
    <a
      href="/"
      onClick={(e) => { e.preventDefault(); go('home'); }}
      className="flex items-center gap-1.5 sm:gap-2 shrink-0 rounded-xl min-h-[44px]"
      aria-label="Olim Conectados, ir al inicio"
    >
      <LogoSymbol className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
      <span className="font-extrabold text-[16px] sm:text-lg tracking-tight text-[#0E2559] whitespace-nowrap">Olim Conectados</span>
    </a>
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-ink/[0.06]">
        <div ref={navRef} className="max-w-[1360px] mx-auto px-3 sm:px-8 h-[64px] sm:h-[68px] flex items-center gap-2 sm:gap-4 lg:gap-6">
          {Logo}

          {/* Navegación de escritorio */}
          <nav aria-label="Principal" className="hidden lg:flex items-center gap-1 flex-1 min-w-0">
            {NAV.map((g) => {
              const active = groupHas(g, activeTab);
              const isOpen = openGroup === g.label;
              if (g.tab) {
                return (
                  <a
                    key={g.label}
                    href="#"
                    onClick={(e) => { e.preventDefault(); go(g.tab!); }}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3 py-2 rounded-full text-[15px] font-medium whitespace-nowrap hover:bg-niebla ${active ? 'underline decoration-sabra decoration-[3px] underline-offset-[10px]' : ''}`}
                  >
                    {g.label}
                  </a>
                );
              }
              return (
                <div key={g.label} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenGroup(isOpen ? null : g.label)}
                    aria-expanded={isOpen}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-[15px] font-medium whitespace-nowrap hover:bg-niebla ${active ? 'underline decoration-sabra decoration-[3px] underline-offset-[10px]' : ''}`}
                  >
                    {g.label}
                    <ChevronDown className={`w-4 h-4 transition ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                  {isOpen && (
                    <div className="absolute left-0 top-full mt-2 w-[320px] bg-white rounded-3xl shadow-[0_20px_50px_rgba(18,19,24,0.18)] border border-ink/[0.06] p-2">
                      {g.items!.map((it) => (
                        <a
                          key={it.tab}
                          href="#"
                          onClick={(e) => { e.preventDefault(); go(it.tab); }}
                          className={`block rounded-2xl px-4 py-3 hover:bg-niebla ${activeTab === it.tab ? 'bg-niebla' : ''}`}
                        >
                          <span className="block font-semibold">{it.label}</span>
                          {it.hint && <span className="block text-sm text-gris">{it.hint}</span>}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden min-[380px]:flex w-11 h-11 rounded-full bg-niebla items-center justify-center hover:bg-[#E2E5EE]"
              aria-label="Buscar en el sitio"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleLargeText}
              aria-pressed={isLargeText}
              className={`hidden sm:inline-flex min-h-[44px] px-4 items-center rounded-full text-sm font-semibold ${isLargeText ? 'bg-ink text-white' : 'bg-niebla hover:bg-[#E2E5EE]'}`}
              title={isLargeText ? 'Volver al tamaño normal' : 'Agrandar el texto'}
            >
              {isLargeText ? 'Texto normal' : 'Texto grande'}
            </button>
            <a href="tel:101" aria-label="Urgencia médica: llamar al 101" className="min-h-[44px] min-w-[44px] px-3.5 sm:px-4 inline-flex items-center justify-center rounded-full bg-mada text-white font-bold text-sm whitespace-nowrap">
              <span className="hidden sm:inline">Urgencia&nbsp;</span>101
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="lg:hidden w-11 h-11 rounded-full bg-ink text-white flex items-center justify-center"
              aria-label="Abrir el menú"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Menú completo en celular y tablet */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="px-3 sm:px-8 h-[64px] sm:h-[68px] flex items-center justify-between border-b border-ink/[0.06]">
            {Logo}
            <button type="button" onClick={() => setMenuOpen(false)} className="w-11 h-11 rounded-full bg-niebla flex items-center justify-center" aria-label="Cerrar el menú">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          <div className="px-4 sm:px-8 py-6 flex flex-col gap-7 pb-28">
            <button
              type="button"
              onClick={() => { setMenuOpen(false); setSearchOpen(true); }}
              className="w-full min-h-[56px] px-5 flex items-center gap-3 rounded-full border-2 border-ink text-left text-[17px] text-gris"
            >
              <Search className="w-5 h-5 text-ink" aria-hidden="true" />
              Buscar en el sitio
            </button>
            {NAV.map((g) => (
              <div key={g.label}>
                {g.tab ? (
                  <a href="#" onClick={(e) => { e.preventDefault(); go(g.tab!); }} className="dsp block text-[2.6rem]">{g.label}</a>
                ) : (
                  <>
                    <p className="dsp text-[2.6rem] mb-3">{g.label}</p>
                    <div className="flex flex-col gap-2">
                      {g.items!.map((it) => (
                        <a key={it.tab} href="#" onClick={(e) => { e.preventDefault(); go(it.tab); }} className={`rounded-2xl px-4 py-3 ${activeTab === it.tab ? 'bg-sabra' : 'bg-niebla'}`}>
                          <span className="block font-semibold text-[17px]">{it.label}</span>
                          {it.hint && <span className="block text-sm text-gris">{it.hint}</span>}
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={onToggleLargeText}
              aria-pressed={isLargeText}
              className={`self-start min-h-[48px] px-5 rounded-full font-semibold ${isLargeText ? 'bg-ink text-white' : 'bg-niebla'}`}
            >
              {isLargeText ? 'Volver al texto normal' : 'Agrandar el texto'}
            </button>
          </div>
        </div>
      )}

      {/* Buscador */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Buscador" onMouseDown={(e) => { if (e.target === e.currentTarget) setSearchOpen(false); }}>
          <div className="bg-white min-h-full sm:min-h-0 sm:mt-20 sm:mx-auto sm:max-w-2xl sm:rounded-[32px] p-5 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between gap-3 mb-4">
              <p className="dsp text-4xl">¿Qué buscas?</p>
              <button type="button" onClick={() => setSearchOpen(false)} className="w-11 h-11 rounded-full bg-niebla flex items-center justify-center" aria-label="Cerrar el buscador">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <GlobalSearchBar
              onNavigateToTab={(t) => go(t)}
              onSendToChat={(q) => { setSearchOpen(false); onSendQueryToChat?.(q); }}
              className="w-full"
              autoFocus
            />
            <p className="mt-6 mb-2 text-sm font-semibold text-gris">Lo más buscado</p>
            <div className="flex flex-wrap gap-2">
              {[
                ['doctors', 'Médicos en español'],
                ['emergency', 'Guardia y Miún'],
                ['checklist', 'Mi primer año'],
                ['bureaucracy', 'Tofes 101'],
                ['crisis-civil', 'Sal Klitá'],
                ['license', 'Canje de licencia'],
                ['bituaj', 'Bituaj Leumi'],
              ].map(([tab, label]) => (
                <button key={tab + label} type="button" onClick={() => go(tab)} className="min-h-[44px] px-4 rounded-full bg-niebla font-semibold text-[15px] hover:bg-[#E2E5EE]">
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
