import React, { useState } from 'react';
import { SUBMISSIONS_ENABLED } from '../config';
import { 
  MapPin, 
  Clock, 
  MessageCircle, 
  Instagram, 
  Users, 
  Croissant, 
  Utensils, 
  Gift, 
  ShoppingBag,
  Sparkles,
  X,
  Check,
  Globe,
  Phone,
  Mail,
  Loader2,
  Facebook
} from 'lucide-react';
import { CommunityStore, CommunityGroup, StoreContact } from '../types';
import { enviarPropuesta } from '../lib/propuestas';

interface CommunityHubProps {
  stores: CommunityStore[];
  groups: CommunityGroup[];
  onNavigateToNightlife?: () => void;
}

export const CommunityHub: React.FC<CommunityHubProps> = ({ stores }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [selectedCity, setSelectedCity] = useState<string>('Todo Israel');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'store' | 'group'>('store');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);

  const categories = [
    'Todos',
    'Panaderías',
    'Comida casera',
    'Productos latinos',
    'Por encargo',
  ];

  const cities = [
    'Todo Israel',
    'Tel Aviv',
    'Merkaz',
    'Jerusalén',
    'Haifa',
  ];

  const CATEGORY_ICON = {
    'Panaderías': Croissant,
    'Comida casera': Utensils,
    'Por encargo': Gift,
    'Productos latinos': ShoppingBag,
  } as const;

  const CONTACT_ICON: Record<StoreContact['type'], React.ElementType> = {
    whatsapp: MessageCircle,
    instagram: Instagram,
    facebook: Facebook,
    web: Globe,
    phone: Phone,
    email: Mail,
  };

  const getStoreMeta = (store: CommunityStore) => {
    const cat = store.filterCategory ?? 'Productos latinos';
    return {
      rubro: store.category,
      icon: CATEGORY_ICON[cat],
      categoryTag: cat,
      zone: store.zone ?? 'Todo Israel',
      cleanAddress: store.shortAddress ?? store.address ?? store.city,
      cleanHours: store.shortHours ?? store.hours ?? 'Consultar',
      tags: store.tags ?? store.specialties.slice(0, 3),
      contacts: store.contacts ?? [],
    };
  };

  const filteredStores = stores.filter((store) => {
    const meta = getStoreMeta(store);
    if (selectedCategory !== 'Todos' && meta.categoryTag !== selectedCategory) return false;
    if (selectedCity !== 'Todo Israel' && meta.zone !== selectedCity && meta.zone !== 'Todo Israel') return false;
    return true;
  });

  const handleOpenAdd = (type: 'store' | 'group') => {
    setModalType(type);
    setSubmitted(false);
    setSendError(false);
    setIsModalOpen(true);
  };

  // Listen to custom event from SectionHeader action button
  React.useEffect(() => {
    const onOpen = () => handleOpenAdd('store');
    window.addEventListener('open-add-store', onOpen);
    return () => window.removeEventListener('open-add-store', onOpen);
  }, []);

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Portada: foto a sangre con el título encima */}
      <section aria-label="Encabezado" className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden min-h-[440px] sm:min-h-[520px] flex items-end text-white">
        <img src="/img/cafe.webp" alt="Mostrador de un café con gente pidiendo" className="absolute inset-0 w-full h-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/45 to-ink/10" />
        <div className="relative p-6 sm:p-12 max-w-[760px]">
          <p className="inline-block mb-4 px-3 py-1.5 rounded-full bg-sabra text-ink text-sm font-semibold">De la comunidad, para la comunidad</p>
          <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)] break-words">Alfajores,<br />yerba<br />y empanadas</h1>
          <p className="mt-4 text-lg sm:text-xl max-w-[42ch]">Comercios latinos y emprendimientos de olim en todo Israel.</p>
        </div>
      </section>

      {/* Filtros: rubro a la izquierda, zona a la derecha */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por rubro">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold transition ${selectedCategory === cat ? 'bg-ink text-white' : 'bg-niebla hover:bg-[#E2E5EE]'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por zona">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              aria-pressed={selectedCity === city}
              className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold transition ${selectedCity === city ? 'bg-mar text-white' : 'bg-niebla hover:bg-[#E2E5EE]'}`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {filteredStores.length === 0 && (
        <div className="rounded-[28px] bg-sabra p-7">
          <p className="dsp text-4xl mb-2">Nada en esta zona todavía</p>
          <p className="mb-5">Prueba con todo Israel o con otro rubro.</p>
          <button type="button" onClick={() => { setSelectedCity('Todo Israel'); setSelectedCategory('Todos'); }} className="min-h-[48px] px-6 rounded-full bg-ink text-white font-bold">Ver todos los comercios</button>
        </div>
      )}

      {filteredStores.length > 0 && (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredStores.map((store, idx) => {
            const meta = getStoreMeta(store);
            const IconComponent = meta.icon;
            const TONES = [
              { card: 'bg-sabra text-ink', sub: 'text-ink/75', badge: 'bg-white text-ink', main: 'bg-ink text-white', alt: 'bg-white/60 text-ink' },
              { card: 'bg-mar text-white', sub: 'text-[#DCE3FF]', badge: 'bg-sabra text-ink', main: 'bg-white text-ink', alt: 'bg-white/20 text-white' },
              { card: 'bg-lavanda text-ink', sub: 'text-[#3F3D56]', badge: 'bg-white text-ink', main: 'bg-ink text-white', alt: 'bg-white text-ink' },
              { card: 'bg-menta text-ink', sub: 'text-[#245A43]', badge: 'bg-white text-ink', main: 'bg-ink text-white', alt: 'bg-white text-ink' },
              { card: 'bg-ink text-white', sub: 'text-[#C9CCD6]', badge: 'bg-sabra text-ink', main: 'bg-white text-ink', alt: 'bg-white/15 text-white' },
            ];
            const t = TONES[idx % TONES.length];
            return (
              <li key={store.id} className={`rounded-[28px] p-6 sm:p-7 flex flex-col gap-5 min-h-[340px] ${t.card}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {store.logo ? (
                      <img src={store.logo} alt="" width={40} height={40} loading="lazy" className="w-10 h-10 rounded-full bg-white object-cover shrink-0" />
                    ) : (
                      <span aria-hidden="true" className="w-10 h-10 rounded-full bg-white/70 text-ink flex items-center justify-center shrink-0"><IconComponent className="w-5 h-5" /></span>
                    )}
                    <p className={`text-sm font-semibold leading-snug ${t.sub}`}>{meta.rubro}</p>
                  </div>
                  {meta.tags[0] && <span className={`shrink-0 text-[13px] font-semibold px-3 py-1 rounded-full ${t.badge}`}>{meta.tags[0]}</span>}
                </div>
                <div className="flex-1">
                  <h3 className="dsp text-[2.4rem] sm:text-[2.8rem] break-words">{store.name}</h3>
                  <p className="mt-3 font-semibold flex items-start gap-2"><MapPin className="w-4 h-4 mt-1 shrink-0" aria-hidden="true" />{meta.cleanAddress}</p>
                  <p className={`mt-1.5 text-[15px] flex items-start gap-2 ${t.sub}`}><Clock className="w-4 h-4 mt-1 shrink-0" aria-hidden="true" />{meta.cleanHours}</p>
                  {meta.tags.length > 1 && <p className={`mt-1.5 text-[15px] ${t.sub}`}>{meta.tags.join(', ')}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {meta.contacts.map((c, i) => {
                    const Icon = CONTACT_ICON[c.type];
                    return (
                      <a
                        key={c.url}
                        href={c.url}
                        target={c.type === 'phone' || c.type === 'email' ? undefined : '_blank'}
                        rel="noopener noreferrer"
                        className={`min-h-[44px] max-w-full px-4 inline-flex items-center gap-2 rounded-full text-[15px] font-semibold ${i === 0 ? t.main : t.alt}`}
                      >
                        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{c.label}</span>
                      </a>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* 4. Tarjeta con borde punteado: Grupos de WhatsApp por ciudad (solo con aportes activos) */}
      {SUBMISSIONS_ENABLED && (
      <div className="border-2 border-dashed border-sabra/60 bg-[#FFFDF9] rounded-[28px] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#2A7050]/10 text-[#2A7050] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-ink text-base sm:text-lg">
              Grupos de WhatsApp por ciudad
            </h4>
            <p className="text-neutral-600 text-sm mt-0.5">
              ¿Administras un grupo de olim? Súmalo y lo publicamos.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleOpenAdd('group')}
          className="min-h-[44px] border border-neutral-300 hover:border-neutral-400 bg-white hover:bg-neutral-50 text-ink font-bold text-sm px-6 py-2.5 rounded-full transition shrink-0 w-full sm:w-auto"
        >
          Sumar mi grupo
        </button>
      </div>
      )}

      {/* Modal para sumar comercio o grupo */}
      {SUBMISSIONS_ENABLED && isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 sm:p-7 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-ink text-xl">
                {modalType === 'store' ? 'Sumar un comercio' : 'Sumar un grupo de WhatsApp'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 hover:bg-neutral-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-green-100 text-[#2A7050] flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <p className="font-extrabold text-ink text-lg">
                  ¡Gracias por sumar a la comunidad!
                </p>
                <p className="text-sm text-neutral-600">
                  Recibimos tu propuesta. La revisamos antes de publicarla.
                </p>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[44px] px-6 py-2 bg-[#2A7050] text-white font-bold rounded-full text-sm"
                >
                  Entendido
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  setSending(true);
                  setSendError(false);
                  try {
                    await enviarPropuesta({
                      tipo: modalType === 'store' ? 'comercio' : 'grupo',
                      nombre: String(f.get('nombre') || '').trim(),
                      zona: String(f.get('zona') || '').trim(),
                      contacto: String(f.get('contacto') || '').trim(),
                      comentario: String(f.get('comentario') || ''),
                    });
                    setSubmitted(true);
                  } catch {
                    setSendError(true);
                  } finally {
                    setSending(false);
                  }
                }}
                className="space-y-3 text-sm"
              >
                <div>
                  <label className="block font-bold text-neutral-800 mb-1">
                    {modalType === 'store' ? 'Nombre del comercio o emprendimiento' : 'Nombre del grupo'}
                  </label>
                  <input
                    required
                    type="text"
                    name="nombre"
                    minLength={2}
                    maxLength={120}
                    placeholder={modalType === 'store' ? 'Ej. Alfajores del Sur' : 'Ej. Olim de Haifa'}
                    className="w-full min-h-[44px] px-3.5 py-2 border border-neutral-300 rounded-full focus:ring-2 focus:ring-[#2A7050] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-800 mb-1">
                    Ciudad o zona
                  </label>
                  <input
                    required
                    type="text"
                    name="zona"
                    minLength={2}
                    maxLength={120}
                    placeholder="Ej. Tel Aviv / Merkaz"
                    className="w-full min-h-[44px] px-3.5 py-2 border border-neutral-300 rounded-full focus:ring-2 focus:ring-[#2A7050] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-800 mb-1">
                    Enlace de contacto (WhatsApp o Instagram)
                  </label>
                  <input
                    required
                    type="text"
                    name="contacto"
                    minLength={3}
                    maxLength={300}
                    placeholder="https://..."
                    className="w-full min-h-[44px] px-3.5 py-2 border border-neutral-300 rounded-full focus:ring-2 focus:ring-[#2A7050] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-800 mb-1">
                    Comentario (opcional)
                  </label>
                  <textarea
                    name="comentario"
                    maxLength={500}
                    rows={2}
                    placeholder="Qué venden, horarios, para quién es el grupo..."
                    className="w-full px-3.5 py-2 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-[#2A7050] outline-none"
                  />
                </div>
                {sendError && (
                  <p className="text-mada font-bold text-sm">No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.</p>
                )}
                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 min-h-[44px] border border-neutral-300 rounded-full font-bold text-neutral-700 hover:bg-neutral-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={sending}
                    className="flex-1 min-h-[44px] bg-[#2A7050] text-white rounded-full font-bold hover:bg-[#235e43] disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {sending && <Loader2 className="w-4 h-4 animate-spin" />}
                    Enviar propuesta
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default CommunityHub;
