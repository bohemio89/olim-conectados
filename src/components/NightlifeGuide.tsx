import React, { useState } from 'react';
import {
  Ticket, 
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
    'Fiesta argentina',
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
    if (venue.name.includes('La Granja')) {
      return {
        coverBg: 'bg-[#183A64]',
        coverIcon: PartyPopper,
        displayType: 'Festival argentino',
        displayAddress: 'Aniversario: Abraham Hostel (Lounge Room), Tel Aviv',
        tags: ['Música argentina', 'Comida', 'Baile'],
        styleCategory: 'Fiesta argentina',
        instagramUrl: 'https://instagram.com/lagranja_fest',
        ticketUrl: 'https://www.go-out.co/event/lgfaniversario',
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

  const CARD_TONES = [
    { card: 'bg-sabra text-ink', badge: 'bg-ink text-white', main: 'bg-ink text-white', alt: 'border-2 border-ink text-ink', rot: '-1.5deg' },
    { card: 'bg-mar text-white', badge: 'bg-[#FF4FA3] text-ink', main: 'bg-white text-ink', alt: 'border-2 border-white text-white', rot: '1.2deg' },
    { card: 'bg-menta text-ink', badge: 'bg-ink text-white', main: 'bg-ink text-white', alt: 'border-2 border-ink text-ink', rot: '-0.8deg' },
  ];

  return (
    <div className="rounded-[28px] sm:rounded-[40px] bg-[#0E1230] p-3 sm:p-5 flex flex-col gap-5 sm:gap-7">
      {/* Portada rosa con los filtros adentro */}
      <section aria-label="Encabezado" className="flex flex-wrap rounded-[24px] sm:rounded-[32px] overflow-hidden bg-[#FF4FA3] text-ink">
        <div className="flex-[999_1_520px] min-w-0 p-6 sm:p-12 flex flex-col gap-7">
          <div>
            <p className="mb-3 text-sm font-semibold">Comunidad</p>
            <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Salir<br />en latino</h1>
            <p className="mt-4 text-lg sm:text-xl">Fiestas y salidas latinas en Israel.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estilo">
            {styleChips.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setSelectedStyle(style)}
                aria-pressed={selectedStyle === style}
                className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold transition ${selectedStyle === style ? 'bg-[#0E1230] text-white' : 'bg-white/35 hover:bg-white/55'}`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-[1_1_340px] relative min-h-[280px] sm:min-h-[440px]">
          <img src="/img/amigos.webp" alt="Tres amigos sentados frente al mar al atardecer" className="absolute inset-0 w-full h-full object-cover" />
        </div>
      </section>

      {/* Aviso: datos sin confirmar */}
      <div className="rounded-[22px] bg-sabra text-ink px-5 py-4 flex items-start gap-3 font-semibold leading-snug">
        <span aria-hidden="true" className="w-7 h-7 shrink-0 rounded-full bg-ink text-sabra flex items-center justify-center font-bold">!</span>
        <p>Datos de Google Maps y de las cuentas de cada lugar, todavía sin confirmar. Las fechas cambian seguido: confirma en su cuenta antes de ir.</p>
      </div>

      {/* Lugares, como afiches */}
      {filteredVenues.length === 0 ? (
        <p className="rounded-[22px] bg-white/10 text-white p-6">No hay lugares de este estilo por ahora. Prueba con "Todas".</p>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 py-2 px-1">
          {filteredVenues.map((venue, idx) => {
            const meta = getVenueMeta(venue);
            const t = CARD_TONES[idx % CARD_TONES.length];
            const linkLabel = meta.instagramUrl.includes('linktr.ee') ? 'Enlaces' : 'Instagram';
            return (
              <li key={venue.id} className={`rounded-[26px] p-6 sm:p-7 min-h-[340px] flex flex-col gap-5 ${t.card}`} style={{ transform: `rotate(${t.rot})` }}>
                <span className={`self-start text-[13px] font-semibold px-3 py-1 rounded-full ${t.badge}`}>{meta.displayType}</span>
                <div className="flex-1">
                  <h3 className="dsp text-[2.6rem] sm:text-[3.1rem] break-words">{venue.name}</h3>
                  <p className="mt-3 font-semibold flex items-start gap-2"><MapPin className="w-4 h-4 mt-1 shrink-0" aria-hidden="true" />{meta.displayAddress}</p>
                  <p className="mt-1.5 text-[15px] opacity-85">{meta.tags.join(', ')}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={meta.instagramUrl} target="_blank" rel="noopener noreferrer" className={`min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full text-[15px] font-semibold ${t.main}`}>
                    <Instagram className="w-4 h-4" aria-hidden="true" />{linkLabel}
                  </a>
                  {'ticketUrl' in meta && meta.ticketUrl && (
                    <a href={meta.ticketUrl} target="_blank" rel="noopener noreferrer" className={`min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full text-[15px] font-semibold ${t.main}`}>
                      <Ticket className="w-4 h-4" aria-hidden="true" />Entradas
                    </a>
                  )}
                  <button type="button" onClick={() => setActiveDateModal(venue)} className={`min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full text-[15px] font-semibold ${t.alt}`}>
                    <Calendar className="w-4 h-4" aria-hidden="true" />Días y horarios
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Modal informativa de próxima fecha */}
      {activeDateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 sm:p-7 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-mar" />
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

            <div className="bg-niebla rounded-2xl p-4 text-[15px] text-ink leading-relaxed">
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
                className="flex-1 min-h-[44px] bg-ink text-white rounded-full font-bold hover:bg-ink-2 text-sm flex items-center justify-center gap-2"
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
