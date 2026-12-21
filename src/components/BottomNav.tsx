import React from 'react';
import { Home, Stethoscope, Ticket, ClipboardCheck, Siren } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  onNavigateToTab: (tabId: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onNavigateToTab,
}) => {
  const items = [
    {
      id: 'home',
      label: 'Inicio',
      icon: Home,
      isEmergency: false,
    },
    {
      id: 'doctors',
      label: 'Médicos',
      icon: Stethoscope,
      isEmergency: false,
    },
    {
      id: 'bureaucracy',
      label: 'Trámites',
      icon: Ticket,
      isEmergency: false,
    },
    {
      id: 'checklist',
      label: 'Mi año',
      icon: ClipboardCheck,
      isEmergency: false,
    },
    {
      id: 'emergency',
      label: 'SOS',
      icon: Siren,
      isEmergency: true,
    },
  ];

  return (
    <nav
      aria-label="Accesos rápidos"
      className="fixed bottom-3 inset-x-3 z-40 lg:hidden h-[68px] rounded-full bg-ink text-white shadow-[0_10px_30px_rgba(18,19,24,0.35)] grid grid-cols-5 px-1 mb-[env(safe-area-inset-bottom,0px)]"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigateToTab(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-full text-[11px] font-semibold ${
              isActive ? 'text-sabra' : item.isEmergency ? 'text-[#FF8A93]' : 'text-white/85'
            }`}
          >
            <Icon className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
            <span className="leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
