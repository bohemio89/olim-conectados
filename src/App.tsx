import React, { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SiteHeader } from './components/SiteHeader';
import { CityLine } from './components/ui';
import { IndexView } from './components/IndexView';
import { FloatingAssistant } from './components/FloatingAssistant';
import { AssistantChat } from './components/AssistantChat';
import { DoctorsDirectory } from './components/DoctorsDirectory';
import { EmergencyGuide } from './components/EmergencyGuide';
import { BituajLeumiGuide } from './components/BituajLeumiGuide';
import { SickLeaveCalculator } from './components/SickLeaveCalculator';
import { DriverLicenseWizard } from './components/DriverLicenseWizard';
import { WarGuide } from './components/WarGuide';
import { BureaucracyGuide } from './components/BureaucracyGuide';
import { CrisisCivilGuide } from './components/CrisisCivilGuide';
import { CommunityHub } from './components/CommunityHub';
import { NightlifeGuide } from './components/NightlifeGuide';
import { OlehChecklist } from './components/OlehChecklist';
import { BusinessPlanGuide } from './components/BusinessPlanGuide';
import { INITIAL_DOCTORS, COMMUNITY_STORES, COMMUNITY_GROUPS, NIGHTLIFE_VENUES } from './data/mockData';
import { Doctor, DoctorReview } from './types';
import { SECTIONS, SECTION_MAP } from './data/navigation';
import { ASSISTANT_ENABLED, SUBMISSIONS_ENABLED } from './config';
import { BottomNav } from './components/BottomNav';
import { LogoSymbol } from './components/LogoSymbol';
import { LegalPages, LegalPageId } from './components/LegalPages';

// Mapeo entre identificador interno de pestaña y ruta de la URL
const TAB_TO_PATH: Record<string, string> = {
  home: '/',
  assistant: '/asistente',
  doctors: '/medicos-en-espanol',
  community: '/comunidad',
  nightlife: '/vida-nocturna',
  'business-plan': '/plan-de-negocio',
  emergency: '/emergencias',
  war: '/guerra-y-emergencias',
  'crisis-civil': '/crisis-civil',
  bituaj: '/bituaj-leumi',
  'sick-leave': '/calculadora-dias-enfermedad',
  license: '/licencia-de-conducir',
  bureaucracy: '/tramites-y-burocracia',
  checklist: '/checklist-aliyah',
  terms: '/terminos-y-condiciones',
  privacy: '/politica-de-privacidad',
  about: '/quienes-somos',
};

const PATH_TO_TAB: Record<string, string> = Object.entries(TAB_TO_PATH).reduce(
  (acc, [tab, path]) => {
    acc[path] = tab;
    return acc;
  },
  {} as Record<string, string>
);

const getTabFromPath = (pathname: string): string => {
  const cleanPath = pathname.replace(/\/$/, '') || '/';
  const tab = PATH_TO_TAB[cleanPath] || 'notfound';
  return tab === 'assistant' && !ASSISTANT_ENABLED ? 'home' : tab;
};

export default function App() {
  // Si el asistente está oculto, /asistente vuelve a la portada.
  useEffect(() => {
    if (!ASSISTANT_ENABLED && window.location.pathname.replace(/\/$/, '') === '/asistente') {
      window.history.replaceState({ tabId: 'home' }, '', '/');
    }
  }, []);

  // Pestaña activa sincronizada con la URL
  const [activeTab, setActiveTabState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return getTabFromPath(window.location.pathname);
    }
    return 'home';
  });

  // Control del tamaño de texto ("A+ Texto")
  const [isLargeText, setIsLargeText] = useState<boolean>(() => {
    try {
      return localStorage.getItem('olim_text_size') === 'large';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isLargeText) {
      document.documentElement.classList.add('large-text');
    } else {
      document.documentElement.classList.remove('large-text');
    }
  }, [isLargeText]);

  const handleToggleLargeText = () => {
    setIsLargeText((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('olim_text_size', next ? 'large' : 'normal');
      } catch {}
      return next;
    });
  };

  // Estado del Asistente Flotante
  const [isFloatingAssistantOpen, setIsFloatingAssistantOpen] = useState<boolean>(false);
  const [floatingAssistantQuery, setFloatingAssistantQuery] = useState<string>('');

  // Lista de médicos con reviews y persistencia
  // Siempre se parte de la lista verificada; no se reutiliza una copia vieja guardada en el navegador.
  const [doctorsList, setDoctorsList] = useState<Doctor[]>(INITIAL_DOCTORS);

  // Navegación con pushState
  const navigateToTab = (requestedTab: string) => {
    const tabId = requestedTab === 'assistant' && !ASSISTANT_ENABLED ? 'home' : requestedTab;
    setActiveTabState(tabId);
    const targetPath = TAB_TO_PATH[tabId] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ tabId }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Manejo de PopState (atrás / adelante)
  useEffect(() => {
    const handlePopState = () => {
      const matchedTab = getTabFromPath(window.location.pathname);
      setActiveTabState(matchedTab);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenAssistantWithQuery = (query: string) => {
    if (activeTab === 'assistant') {
      // Si ya está en la vista completa del asistente
      setFloatingAssistantQuery(query);
    } else {
      // Abre la burbuja flotante con esa pregunta
      setFloatingAssistantQuery(query);
      setIsFloatingAssistantOpen(true);
    }
  };

  const handleAddDoctor = (newDoc: Doctor) => {
    setDoctorsList((prev) => {
      const updated = [newDoc, ...prev];
      try {
        localStorage.setItem('olim_community_doctors', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleAddReview = (doctorId: string, newReview: DoctorReview) => {
    setDoctorsList((prev) => {
      const updated = prev.map((doc) => {
        if (doc.id === doctorId) {
          const updatedReviews = [newReview, ...(doc.reviews || [])];
          return {
            ...doc,
            reviews: updatedReviews,
            reviewsCount: (doc.reviewsCount || 0) + 1,
          };
        }
        return doc;
      });
      try {
        localStorage.setItem('olim_community_doctors', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const currentSection = SECTION_MAP[activeTab];

  // Título de la pestaña del navegador según la sección
  useEffect(() => {
    const LEGAL_TITLES: Record<string, string> = {
      terms: 'Términos y Condiciones',
      privacy: 'Política de Privacidad',
      about: 'Quiénes somos',
      notfound: 'Página no encontrada',
    };
    const name = currentSection?.name || LEGAL_TITLES[activeTab];
    document.title = name
      ? `${name} · Olim Conectados`
      : 'Olim Conectados | Toda la información de tu Aliyah en español';
  }, [activeTab, currentSection]);

  return (
    <div className="min-h-screen bg-white text-ink font-sans selection:bg-sabra selection:text-ink">
      <SiteHeader
        activeTab={activeTab}
        onNavigateToTab={navigateToTab}
        onSendQueryToChat={(q) => handleOpenAssistantWithQuery(q)}
        isLargeText={isLargeText}
        onToggleLargeText={handleToggleLargeText}
      />
      <div className="flex flex-col min-w-0">
        {/* Viewport de Contenido con espaciado inferior: 164 px en celular, 96 px en notebook */}
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-3 sm:px-8 pt-3 sm:pt-4 pb-10 flex flex-col">
          
          <div>
            {/* Index (Portada) */}
            {activeTab === 'home' && (
              <IndexView
                onNavigateToTab={navigateToTab}
                onOpenAssistantWithQuery={handleOpenAssistantWithQuery}
              />
            )}

            {/* Dirección que no existe */}
            {activeTab === 'notfound' && (
              <div className="rounded-[36px] bg-sabra p-8 sm:p-12">
                <h1 className="dsp text-[clamp(2.4rem,7vw,6rem)] break-words">No encontramos esta página</h1>
                <p className="mt-4 text-lg max-w-[46ch]">Puede que el enlace esté mal escrito o que la sección haya cambiado de lugar.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  {[['home', 'Ir al inicio'], ['doctors', 'Médicos en español'], ['bureaucracy', 'Trámites'], ['emergency', 'Guardia y Miún']].map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => navigateToTab(id)}
                      className={`min-h-[48px] px-5 rounded-full font-bold ${id === 'home' ? 'bg-ink text-white' : 'bg-white text-ink'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Páginas legales e institucionales */}
            {(activeTab === 'terms' || activeTab === 'privacy' || activeTab === 'about') && (
              <LegalPages page={activeTab as LegalPageId} onNavigateToTab={navigateToTab} />
            )}

            {/* Secciones Internas: Encabezado Universal + Contenido Original */}
            {activeTab !== 'home' && currentSection && (
              <div>
                {/* Contenido propio de cada sección (intacto) */}
                <div>
                  {ASSISTANT_ENABLED && activeTab === 'assistant' && (
                    <AssistantChat 
                      initialQuery={floatingAssistantQuery} 
                      onNavigateToTab={navigateToTab}
                    />
                  )}
                  {activeTab === 'doctors' && (
                    <DoctorsDirectory 
                      doctors={doctorsList} 
                      onAddReview={handleAddReview}
                      onAddDoctor={handleAddDoctor}
                    />
                  )}
                  {activeTab === 'emergency' && <EmergencyGuide />}
                  {activeTab === 'war' && <WarGuide />}
                  {activeTab === 'business-plan' && <BusinessPlanGuide />}
                  {activeTab === 'crisis-civil' && <CrisisCivilGuide />}
                  {activeTab === 'checklist' && (
                    <OlehChecklist
                      onNavigateToTab={navigateToTab}
                    />
                  )}
                  {activeTab === 'bituaj' && <BituajLeumiGuide />}
                  {activeTab === 'sick-leave' && (
                    <SickLeaveCalculator onNavigateToTab={navigateToTab} />
                  )}
                  {activeTab === 'license' && <DriverLicenseWizard />}
                  {activeTab === 'bureaucracy' && <BureaucracyGuide />}
                  {activeTab === 'community' && (
                    <CommunityHub 
                      stores={COMMUNITY_STORES} 
                      groups={COMMUNITY_GROUPS} 
                      onNavigateToNightlife={() => navigateToTab('nightlife')}
                    />
                  )}
                  {activeTab === 'nightlife' && (
                    <NightlifeGuide venues={NIGHTLIFE_VENUES} />
                  )}
                </div>
              </div>
            )}
          </div>

        </main>
        <footer className="mt-6">
          <CityLine className="block w-full h-[70px] sm:h-[110px]" />
          <div className="bg-mar text-white pb-16 lg:pb-0">
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 sm:py-12 flex flex-wrap gap-x-16 gap-y-8">
              <div className="flex-[999_1_460px] min-w-0">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shrink-0"><LogoSymbol className="w-9 h-9" /></span>
                  <span className="font-extrabold text-xl tracking-tight">Olim Conectados</span>
                </div>
                <p className="text-[15px] text-[#DCE3FF] max-w-[64ch]">
                  Orientación práctica para la comunidad, con fuente oficial. No reemplaza una consulta médica, asesoramiento legal ni las decisiones del Bituaj Leumi o tu Kupá. Proyecto personal, independiente y sin fines de lucro, sin relación con el Ministerio de Aliá e Integración, la Agencia Judía ni ninguna entidad gubernamental de Israel.
                </p>
              </div>
              <nav aria-label="Enlaces del pie" className="flex-[1_1_220px] flex flex-col gap-1 text-[15px]">
                {[['about', 'Quiénes somos'], ['terms', 'Términos y condiciones'], ['privacy', 'Política de privacidad']].map(([id, label]) => (
                  <button key={id} onClick={() => navigateToTab(id)} className="text-left min-h-[40px] underline underline-offset-4 decoration-white/40 hover:decoration-white">
                    {label}
                  </button>
                ))}
                <a href="tel:101" className="min-h-[40px] inline-flex items-center font-bold text-sabra">Urgencia médica: 101</a>
              </nav>
            </div>
          </div>
        </footer>
      </div>

      {/* 4 & 5. Asistente IA Olim (Burbuja Flotante y Panel/Drawer) */}
      {ASSISTANT_ENABLED && <FloatingAssistant
        activeTab={activeTab}
        isOpen={isFloatingAssistantOpen}
        onToggle={() => setIsFloatingAssistantOpen((prev) => !prev)}
        onClose={() => setIsFloatingAssistantOpen(false)}
        presetQuery={floatingAssistantQuery}
        onNavigateToTab={navigateToTab}
      />}

      {/* 3. Barra de Navegación Inferior en Celular (lg:hidden) */}
      <BottomNav
        activeTab={activeTab}
        onNavigateToTab={navigateToTab}
      />

      <Analytics />
    </div>
  );
}
