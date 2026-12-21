import React, { useState } from 'react';
import { 
  Music, 
  Disc3, 
  PartyPopper, 
  MapPin, 
  Calendar, 
  Instagram, 
  Info,
  X,
  ExternalLink
} from 'lucide-react';
import { NightlifeVenue } from '../types';
import { PageHero } from './ui';

interface NightlifeGuideProps {
  venues: NightlifeVenue[];
}

export const NightlifeGuide: React.FC<NightlifeGuideProps> = ({ venues }) => {
  const [selectedStyle, setSelectedStyle] = useState<string>('Todas');
  const [activeDateModal, setActiveDateModal] = useState<NightlifeVenue | null>(null);

  const styleChips = [
    'Todas',
    'Reggaetón',
    'Salsa & Bachata',
    'Fiestas variadas',
  ];

  // Helper metadata per venue to exactly match design in screenshot
  const getVenueMeta = (venue: NightlifeVenue) => {
    if (venue.name.includes('Pasión Latina')) {
      return {
        coverBg: 'bg-[#39182E]',
        coverIcon: Music,
        displayType: 'Boliche latino',
        displayAddress: 'Morfium Club, Ibn Gabirol 30, Tel Aviv',
        tags: ['Reggaetón', 'Old school'],
        styleCategory: 'Reggaetón',
        instagramUrl: 'https://linktr.ee/PasionLatinatlv',
      };
    }
    if (venue.name.includes('Havana')) {
      return {
        coverBg: 'bg-[#7A3F1F]',
        coverIcon: Disc3,
        displayType: 'Salsa & bachata',
        displayAddress: 'Yigal Alon 126, Tel Aviv',
        tags: ['Salsa', 'Bachata', 'Kizomba'],
        styleCategory: 'Salsa & Bachata',
        instagramUrl: 'https://instagram.com/havanaclubtlv',
      };
    }
    // Cachengue TLV
    return {
      coverBg: 'bg-[#183A64]',
      coverIcon: PartyPopper,
      displayType: 'Productora de eventos (no es fiesta latina)',
      displayAddress: 'Tel Aviv-Yafo · sin lugar fijo',
      tags: ['Variado'],
      styleCategory: 'Fiestas variadas',
      instagramUrl: 'https://instagram.com/cachengue.tlv',
    };
  };

  const filteredVenues = venues.filter((venue) => {
    if (selectedStyle === 'Todas') return true;
    const meta = getVenueMeta(venue);
    return meta.styleCategory === selectedStyle;
  });

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PageHero
        tone="rosa"
        eyebrow="Comunidad"
        title={<>Salir<br />en latino</>}
        subtitle="Fiestas y salidas latinas en Israel."
        aside={<img src="/img/amigos.webp" alt="Tres amigos sentados frente al mar al atardecer" className="absolute inset-0 w-full h-full object-cover" />}
        asideClassName="relative min-h-[280px] sm:min-h-[420px]"
      />
      
      {/* 1. Chips de estilo: Todas, Reggaetón, Salsa & Bachata, Fiestas variadas */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {styleChips.map((style) => {
          const isActive = selectedStyle === style;
          return (
            <button
              key={style}
              type="button"
              onClick={() => setSelectedStyle(style)}
              className={`min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full font-bold whitespace-nowrap transition ${
                isActive
                  ? 'bg-ink text-white'
                  : 'bg-white text-neutral-800 border border-neutral-200/90 hover:bg-neutral-50'
              }`}
            >
              {style}
            </button>
          );
        })}
      </div>

      {/* 2. Fichas en 3 columnas (1 en celular) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredVenues.map((venue) => {
          const meta = getVenueMeta(venue);
          const CoverIcon = meta.coverIcon;

          return (
            <div
              key={venue.id}
              className="bg-[#F4F5F9] rounded-[28px] overflow-hidden flex flex-col justify-between hover:border-[#2A7050]/40 transition space-y-4 p-5"
            >
              <div className="space-y-4">
                {/* Portada de color e ícono */}
                <div className={`w-full h-36 rounded-2xl ${meta.coverBg} flex items-center justify-center text-white shadow-inner`}>
                  <CoverIcon className="w-9 h-9 text-white/90" />
                </div>

                {/* Nombre y Tipo */}
                <div>
                  <h3 className="font-extrabold text-ink text-xl leading-tight">
                    {venue.name}
                  </h3>
                  <p className="text-sm text-neutral-500 font-medium mt-0.5">
                    {meta.displayType}
                  </p>
                </div>

                {/* Dirección */}
                <div className="flex items-center gap-2 text-sm text-neutral-600">
                  <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
                  <span>{meta.displayAddress}</span>
                </div>

                {/* Etiquetas */}
                <div className="flex flex-wrap gap-1.5">
                  {meta.tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-neutral-100 text-neutral-700 font-bold text-xs px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Botones: Próxima fecha e Instagram */}
              <div className="flex items-center gap-2 pt-3 border-t border-black/5">
                <button
                  type="button"
                  onClick={() => setActiveDateModal(venue)}
                  className="flex-1 min-h-[44px] bg-[#2A7050] hover:bg-[#235e43] text-white font-bold text-sm py-2.5 px-3 rounded-full flex items-center justify-center gap-2 transition"
                >
                  <Calendar className="w-4 h-4 text-white" />
                  <span>Días y horarios</span>
                </button>
                <a
                  href={meta.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[44px] border border-neutral-300 hover:border-neutral-400 bg-white hover:bg-neutral-50 text-neutral-800 font-bold text-sm py-2.5 px-3 rounded-full flex items-center justify-center gap-2 transition"
                >
                  <Instagram className="w-4 h-4 text-neutral-800" />
                  <span>{meta.instagramUrl.includes('linktr.ee') ? 'Enlaces' : 'Instagram'}</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Franja al pie: Las fechas cambian seguido: confirma en Instagram antes de ir. */}
      <div className="bg-[#FFF6E5] border border-sabra/30 rounded-2xl p-4 flex items-center gap-3 text-sm text-[#8A5612] font-semibold">
        <Info className="w-5 h-5 text-[#E8A33D] shrink-0" />
        <p className="leading-snug">
          Datos de Google Maps y de las cuentas de cada lugar, todavía sin confirmar. Las fechas cambian seguido: confirma en su cuenta antes de ir.
        </p>
      </div>

      {/* Modal informativa de próxima fecha */}
      {activeDateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 sm:p-7 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-[#2A7050]" />
                <h3 className="font-extrabold text-ink text-xl">
                  {activeDateModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDateModal(null)}
                aria-label="Cerrar"
                className="w-11 h-11 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 hover:bg-neutral-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#F8F9FB] rounded-2xl p-4 text-sm text-neutral-700 leading-relaxed">
              <p className="font-bold text-ink mb-1">Días y horarios:</p>
              <p>{activeDateModal.schedule}</p>
            </div>

            <p className="text-xs text-neutral-500">
              Según Google Maps y la cuenta del lugar al momento de la carga. Confírmalo en su cuenta antes de ir.
            </p>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setActiveDateModal(null)}
                className="flex-1 min-h-[44px] border border-neutral-300 rounded-full font-bold text-neutral-700 hover:bg-neutral-50 text-sm"
              >
                Cerrar
              </button>
              <a
                href={getVenueMeta(activeDateModal).instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] bg-[#2A7050] text-white rounded-full font-bold hover:bg-[#235e43] text-sm flex items-center justify-center gap-2"
              >
                <Instagram className="w-4 h-4" />
                <span>Ver su cuenta</span>
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default NightlifeGuide;
