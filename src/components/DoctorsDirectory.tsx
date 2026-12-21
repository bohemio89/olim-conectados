import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Plus, 
  AlertCircle, 
  CheckCircle2, 
  Stethoscope, 
  Sparkles, 
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { Doctor, KupaName, DoctorReview } from '../types';
import { SUBMISSIONS_ENABLED } from '../config';
import { specialtyGroup } from '../lib/specialtyGroups';

// Teléfonos de cada Kupá (Ministerio de Salud). Se usan si el médico no tiene teléfono propio.
const KUPA_PHONE: Record<string, string> = {
  Clalit: '*2700',
  Maccabi: '*3555',
  Meuhedet: '*3833',
  Leumit: '*507'
};

// Logos oficiales: cuando estén los archivos en public/kupot/, agrégalos acá (ej. Clalit: '/kupot/clalit.svg').
const KUPA_LOGO: Partial<Record<string, string>> = {};

const KUPA_DOT: Record<string, string> = {
  Clalit: 'bg-[#1F5F8B]',
  Maccabi: 'bg-[#2A7050]',
  Meuhedet: 'bg-[#B85D19]',
  Leumit: 'bg-[#6B4FA0]'
};

const KupaMark: React.FC<{ kupa: string; size?: 'sm' | 'md'; light?: boolean }> = ({ kupa, size = 'sm', light = false }) => {
  const dim = size === 'md' ? 'w-7 h-7 text-xs' : 'w-5 h-5 text-xs';
  const logo = KUPA_LOGO[kupa];
  if (logo) {
    return <img src={logo} alt={kupa} className={`${dim} rounded-full bg-white object-contain shrink-0`} />;
  }
  return (
    <span
      aria-hidden="true"
      className={`${dim} rounded-full font-black flex items-center justify-center shrink-0 ${
        light ? 'bg-white text-[#0E2559]' : `${KUPA_DOT[kupa] || 'bg-slate-600'} text-white`
      }`}
    >
      {kupa.charAt(0)}
    </span>
  );
};

interface DoctorsDirectoryProps {
  doctors: Doctor[];
  onAddReview: (doctorId: string, review: DoctorReview) => void;
  onAddDoctor: (newDoctor: Doctor) => void;
}

const AVAILABLE_KUPOT = ['Clalit', 'Maccabi', 'Meuhedet', 'Leumit', 'Privado'];

// 3. Unifica las ciudades al filtrar: "Tel Aviv - Yafo" y "Tel Aviv-Yafo" son la misma (usa "Tel Aviv-Yafo")
export const normalizeCity = (city: string): string => {
  if (!city) return '';
  const trimmed = city.trim();
  if (
    trimmed === 'Tel Aviv - Yafo' || 
    trimmed === 'Tel Aviv' || 
    trimmed === 'Tel Aviv-Yafo' ||
    trimmed.startsWith('Tel Aviv-Yafo')
  ) {
    return 'Tel Aviv-Yafo';
  }
  return trimmed;
};

// Marca que solo reciben los médicos de la comunidad aprobados a mano en Supabase.
const APPROVED_MARK = 'VERIFICADO por Olim Conectados en la ficha oficial de su Kupá';

export const DoctorsDirectory: React.FC<DoctorsDirectoryProps> = ({ 
  doctors: initialDoctors, 
  onAddReview,
  onAddDoctor 
}) => {
  const [cloudDoctors, setCloudDoctors] = useState<Doctor[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedKupa, setSelectedKupa] = useState<string>('Todas');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('Todas');
  // Por defecto en Tel Aviv-Yafo como en las imágenes de referencia
  const [selectedCity, setSelectedCity] = useState<string>('Tel Aviv-Yafo');
  const [visibleCount, setVisibleCount] = useState<number>(12);

  // Sincronización desde la base en la nube: solo cuando los aportes están activos.
  // Hoy la lista completa está en el sitio y la base vieja está pausada.
  useEffect(() => {
    if (!SUBMISSIONS_ENABLED) return;
    const fetchCloudDoctors = async () => {
      try {
        const res = await fetch('/api/doctors');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const formatted: Doctor[] = data.map((item: any) => ({
              id: item.id,
              name: item.name,
              specialty: item.specialty,
              city: item.city,
              address: item.address || undefined,
              phone: item.phone || 'No especificado',
              kupot: item.kupa ? [item.kupa] : [],
              // Solo se publica lo que un administrador aprobó a mano (columna approved).
              consultationFocus: item.approved === true ? APPROVED_MARK : 'PENDIENTE de revisión',
              reviews: Array.isArray(item.comments)
                ? item.comments.map((c: any, idx: number) => ({
                    id: c.id || `rev-${idx}-${Date.now()}`,
                    author: c.author || 'Olé de la comunidad',
                    date: c.date || 'Reciente',
                    comment: c.comment || c.text || '',
                    isVerifiedOle: c.isVerifiedOle === true,
                  }))
                : [],
              reviewsCount: Array.isArray(item.comments) ? item.comments.length : 0,
              isCommunityAdded: true,
              uploadedAt: item.created_at ? new Date(item.created_at).toLocaleDateString('es-ES') : 'Reciente',
              officialLink: item.officialLink || item.official_link || undefined
            }));
            setCloudDoctors(formatted);
          }
        }
      } catch (err) {
        console.warn('Error cargando médicos desde la nube:', err);
      }
    };

    fetchCloudDoctors();
  }, []);

  // Fusión: Médicos iniciales + Médicos de la nube
  const allDoctors: Doctor[] = useMemo(() => [
    ...cloudDoctors,
    ...initialDoctors.filter((doc) => !cloudDoctors.some((cDoc) => cDoc.id === doc.id || cDoc.name.toLowerCase() === doc.name.toLowerCase()))
  ], [cloudDoctors, initialDoctors]);

  // 1. Muestra solo los médicos verificados: los que tienen "VERIFICADO" en consultationFocus
  const verifiedDoctors: Doctor[] = useMemo(() => {
    return allDoctors.filter((doc) => {
      const focus = doc.consultationFocus || '';
      // Los médicos sumados por la comunidad no se muestran hasta que se revisan.
      if (doc.isCommunityAdded && focus !== APPROVED_MARK) return false;
      return focus.includes('VERIFICADO');
    });
  }, [allDoctors]);

  // Cantidades calculadas por Kupá sobre los médicos verificados
  const kupaCounts = useMemo(() => {
    return {
      Todas: verifiedDoctors.length,
      Clalit: verifiedDoctors.filter((d) => d.kupot.includes('Clalit')).length,
      Maccabi: verifiedDoctors.filter((d) => d.kupot.includes('Maccabi')).length,
      Meuhedet: verifiedDoctors.filter((d) => d.kupot.includes('Meuhedet')).length,
      Leumit: verifiedDoctors.filter((d) => d.kupot.includes('Leumit')).length,
      Privado: verifiedDoctors.filter((d) => d.kupot.includes('Privado')).length,
    };
  }, [verifiedDoctors]);

  // Extraer lista única de ciudades normalizadas y especialidades
  const cities = useMemo(() => [
    'Todas',
    ...Array.from(new Set(verifiedDoctors.map((d) => normalizeCity(d.city)).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'es'))
  ], [verifiedDoctors]);

  const specialties = useMemo(() => [
    'Todas',
    ...Array.from(new Set(verifiedDoctors.map((d) => specialtyGroup(d.specialty)))).sort((a, b) => a.localeCompare(b, 'es'))
  ], [verifiedDoctors]);

  // 4. Al cambiar un filtro, vuelve a 12
  useEffect(() => {
    setVisibleCount(12);
  }, [selectedKupa, selectedCity, selectedSpecialty, searchTerm]);

  // Filtrado de médicos
  const filteredDoctors = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return verifiedDoctors.filter((doc) => {
      const docCity = normalizeCity(doc.city);
      const matchesSearch =
        !term ||
        doc.name.toLowerCase().includes(term) ||
        doc.specialty.toLowerCase().includes(term) ||
        docCity.toLowerCase().includes(term) ||
        (doc.address && doc.address.toLowerCase().includes(term));

      const matchesKupa =
        selectedKupa === 'Todas' || doc.kupot.includes(selectedKupa as KupaName);

      const matchesSpecialty =
        selectedSpecialty === 'Todas' || specialtyGroup(doc.specialty) === selectedSpecialty;

      const matchesCity = selectedCity === 'Todas' || docCity === selectedCity;

      return matchesSearch && matchesKupa && matchesSpecialty && matchesCity;
    });
  }, [verifiedDoctors, selectedKupa, selectedCity, selectedSpecialty, searchTerm]);

  // Modal State para recomendar / agregar
  const [modalMode, setModalMode] = useState<'addDoctor' | 'addReview' | null>(null);
  const [selectedDoctorForReview, setSelectedDoctorForReview] = useState<Doctor | null>(null);

  // Form Fields
  const [doctorName, setDoctorName] = useState('');
  const [doctorSpecialty, setDoctorSpecialty] = useState('');
  const [doctorCity, setDoctorCity] = useState('');
  const [doctorAddress, setDoctorAddress] = useState('');
  const [doctorPhone, setDoctorPhone] = useState('');
  const [doctorOfficialLink, setDoctorOfficialLink] = useState('');
  const [selectedKupot, setSelectedKupot] = useState<string[]>([]);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');

  // Moderation state
  const [isCheckingModeration, setIsCheckingModeration] = useState(false);
  const [moderationFeedback, setModerationFeedback] = useState<{
    isAllowed: boolean;
    flagged: boolean;
    reason: string;
    suggestedRewrite?: string;
  } | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  const openAddDoctorModal = () => {
    setModalMode('addDoctor');
    setSelectedDoctorForReview(null);
    setDoctorName('');
    setDoctorSpecialty('');
    setDoctorCity('');
    setDoctorAddress('');
    setDoctorPhone('');
    setDoctorOfficialLink('');
    setSelectedKupot([]);
    setAuthorName('');
    setCommentText('');
    setModerationFeedback(null);
    setSubmissionSuccess(false);
  };

  // Escuchar evento del botón en el encabezado
  useEffect(() => {
    const handleOpenRecommend = () => openAddDoctorModal();
    window.addEventListener('open-recommend-doctor', handleOpenRecommend);
    return () => window.removeEventListener('open-recommend-doctor', handleOpenRecommend);
  }, []);

  const closeModal = () => {
    setModalMode(null);
    setSelectedDoctorForReview(null);
    setModerationFeedback(null);
    setSubmissionSuccess(false);
  };

  const handleKupaToggle = (kupa: string) => {
    if (selectedKupot.includes(kupa)) {
      setSelectedKupot(selectedKupot.filter((k) => k !== kupa));
    } else {
      setSelectedKupot([...selectedKupot, kupa]);
    }
  };

  const handleTestOrSubmit = async (submitDirectly: boolean = false) => {
    if (!commentText.trim()) return;
    if (
      modalMode === 'addDoctor' &&
      (!doctorName.trim() || !doctorSpecialty.trim() || !doctorCity.trim() || !doctorAddress.trim())
    ) {
      alert('Por favor completa todos los campos requeridos: Nombre, Especialidad, Ciudad y Dirección.');
      return;
    }

    setIsCheckingModeration(true);
    setModerationFeedback(null);

    try {
      const res = await fetch('/api/moderate-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewText: commentText,
          doctorName: modalMode === 'addDoctor' ? doctorName : selectedDoctorForReview?.name,
          specialty: modalMode === 'addDoctor' ? doctorSpecialty : selectedDoctorForReview?.specialty,
        }),
      });

      const data = await res.json();
      setModerationFeedback(data);

      if (submitDirectly && data.isAllowed && !data.flagged) {
        completeSubmission(commentText);
      }
    } catch (err) {
      console.error('Error al moderar reseña:', err);
      const forbidden = /estafador|inútil|pelotudo|boludo|hijo de|chanta|garca/i.test(commentText);
      if (forbidden) {
        setModerationFeedback({
          isAllowed: false,
          flagged: true,
          reason: 'Detectamos descalificaciones personales o agravios contrarios a la ley de difamación (Lashon Hará).',
          suggestedRewrite: 'Durante la consulta considero que la atención fue apresurada y no se explicaron suficientes opciones previas antes de plantear tratamientos.',
        });
      } else {
        if (submitDirectly) {
          completeSubmission(commentText);
        } else {
          setModerationFeedback({
            isAllowed: true,
            flagged: false,
            reason: 'Comentario aprobado: se enfoca en hechos objetivos de la consulta.',
          });
        }
      }
    } finally {
      setIsCheckingModeration(false);
    }
  };

  const completeSubmission = async (text: string) => {
    const todayStr = new Date().toLocaleDateString('es-ES');

    if (modalMode === 'addDoctor') {
      const newReview: DoctorReview = {
        id: `rev-${Date.now()}`,
        author: authorName.trim() || 'Olé de la comunidad',
        date: todayStr,
        comment: text.trim(),
        isVerifiedOle: false,
      };

      const newDoctorEntry: Doctor = {
        id: `doc-${Date.now()}`,
        name: doctorName.trim(),
        specialty: doctorSpecialty.trim(),
        city: doctorCity.trim(),
        address: doctorAddress.trim(),
        phone: doctorPhone.trim() || 'No especificado',
        kupot: selectedKupot,
        consultationFocus: 'PENDIENTE de revisión en la ficha oficial de su Kupá',
        reviews: [newReview],
        reviewsCount: 1,
        isCommunityAdded: true,
        uploadedAt: todayStr,
        officialLink: doctorOfficialLink.trim() || undefined,
      };

      try {
        await fetch('/api/doctors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: newDoctorEntry.id,
            name: newDoctorEntry.name,
            specialty: newDoctorEntry.specialty,
            kupa: selectedKupot.join(', '),
            city: newDoctorEntry.city,
            address: newDoctorEntry.address,
            phone: newDoctorEntry.phone,
            source: 'Comunidad',
            verified: false,
            officialLink: newDoctorEntry.officialLink,
            comments: [
              {
                author: newReview.author,
                date: newReview.date,
                comment: newReview.comment,
                text: newReview.comment
              }
            ]
          }),
        });
      } catch (err) {
        console.error('Error persistiendo en Supabase:', err);
      }

      setSubmissionSuccess(true);
    }

    setTimeout(() => {
      closeModal();
    }, 1800);
  };

  const applySuggestedRewrite = () => {
    if (moderationFeedback?.suggestedRewrite) {
      setCommentText(moderationFeedback.suggestedRewrite);
      setModerationFeedback({
        isAllowed: true,
        flagged: false,
        reason: 'Se ha adoptado la versión constructiva y factual adaptada a las normas.',
      });
    }
  };

  // Color del chip según Kupá
  const getKupaBadgeColor = (kupa: string) => {
    switch (kupa) {
      case 'Clalit':
        return 'bg-[#1F5F8B] text-white';
      case 'Maccabi':
        return 'bg-[#2A7050] text-white';
      case 'Meuhedet':
        return 'bg-[#B85D19] text-white';
      case 'Leumit':
        return 'bg-[#6B4FA0] text-white';
      default:
        return 'bg-slate-700 text-white';
    }
  };

  const getKupaDotColor = (kupa: string) => {
    switch (kupa) {
      case 'Clalit':
        return 'bg-[#1F5F8B]';
      case 'Maccabi':
        return 'bg-[#2A7050]';
      case 'Meuhedet':
        return 'bg-[#B85D19]';
      case 'Leumit':
        return 'bg-[#6B4FA0]';
      default:
        return 'bg-slate-600';
    }
  };

  const KUPA_TILE: Record<string, string> = { Clalit: 'bg-mar text-white', Maccabi: 'bg-verde text-white', Meuhedet: 'bg-sabra text-ink', Leumit: 'bg-lavanda text-ink', Privado: 'bg-niebla text-ink' };
  const initials = (name: string) => name.replace(/^(Dra?\.|Lic\.|Prof\.)\s*/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const topSpecialties = useMemo(() => {
    const counts: Record<string, number> = {};
    verifiedDoctors.forEach((d) => { const g = specialtyGroup(d.specialty); counts[g] = (counts[g] || 0) + 1; });
    return Object.entries(counts).sort((x, y) => y[1] - x[1]).slice(0, 7);
  }, [verifiedDoctors]);
  const topCities = useMemo(() => {
    const counts: Record<string, number> = {};
    verifiedDoctors.forEach((d) => { const c = normalizeCity(d.city); if (c) counts[c] = (counts[c] || 0) + 1; });
    return Object.entries(counts).sort((x, y) => y[1] - x[1]).slice(0, 6);
  }, [verifiedDoctors]);
  const maxCity = topCities[0]?.[1] || 1;
  const fmt = (n: number) => n.toLocaleString('es-AR');

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {/* Encabezado con foto y elección de Kupá */}
      <section className="flex flex-wrap rounded-[28px] sm:rounded-[36px] overflow-hidden bg-menta" aria-label="Encabezado">
        <div className="flex-[999_1_560px] min-w-0 p-6 sm:p-12 flex flex-col gap-8">
          <div>
            <p className="mb-3 text-sm font-semibold text-[#136B45]">Directorio revisado contra las cartillas oficiales de cada Kupá</p>
            <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Médicos que<br />hablan español</h1>
            <p className="mt-4 text-lg sm:text-xl max-w-[46ch]">{fmt(kupaCounts.Todas)} médicos de las cuatro Kupot. Cada uno con el link a su ficha oficial, para que confirmes dirección y horario antes de ir.</p>
          </div>
          <div>
            <p className="mb-3 font-semibold">¿De qué Kupá eres?</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['Maccabi', 'Clalit', 'Leumit', 'Meuhedet'] as const).map((kupa) => {
                const on = selectedKupa === kupa;
                return (
                  <button
                    key={kupa}
                    type="button"
                    onClick={() => setSelectedKupa(on ? 'Todas' : kupa)}
                    aria-pressed={on}
                    className={`text-left rounded-[22px] px-4 py-3.5 flex flex-col gap-1 transition ${on ? 'bg-ink text-white' : 'bg-white hover:-translate-y-0.5'}`}
                  >
                    <span className="dsp text-[2.6rem]">{kupaCounts[kupa]}</span>
                    <span className="font-semibold">{kupa}</span>
                  </button>
                );
              })}
            </div>
            {kupaCounts.Privado > 0 && (
              <button type="button" onClick={() => setSelectedKupa(selectedKupa === 'Privado' ? 'Todas' : 'Privado')} aria-pressed={selectedKupa === 'Privado'} className={`mt-3 min-h-[44px] px-4 rounded-full text-[15px] font-semibold ${selectedKupa === 'Privado' ? 'bg-ink text-white' : 'bg-white/70'}`}>
                Consulta privada ({kupaCounts.Privado})
              </button>
            )}
          </div>
        </div>
        <div className="flex-[1_1_360px] relative min-h-[300px] sm:min-h-[420px]">
          <img src="/img/medico.webp" alt="Un médico le explica algo a una madre y su hijo en el consultorio" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute left-5 right-5 bottom-5 sm:left-6 sm:bottom-6 max-w-[310px] bg-white rounded-[22px] p-4 shadow-[0_14px_36px_rgba(18,19,24,0.25)] text-[15px] leading-snug">
            <p className="font-bold mb-1">Cómo revisamos cada médico</p>
            <p className="text-[#3F3D56]">Comparamos sus datos con la cartilla oficial de su Kupá. Si ya no figura, lo sacamos del directorio.</p>
          </div>
        </div>
      </section>

      {/* Filtros */}
      <section aria-label="Filtros" className="flex flex-col gap-4 pt-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="sr-only" htmlFor="doc-city">Ciudad</label>
          <select
            id="doc-city"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="min-h-[52px] pl-5 pr-10 rounded-full border-2 border-ink bg-white font-semibold text-base"
          >
            {cities.map((c) => (
              <option key={c} value={c}>{c === 'Todas' ? 'Todas las ciudades' : c}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="doc-search">Buscar por nombre</label>
          <input
            id="doc-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre o especialidad"
            className="min-h-[52px] px-5 rounded-full border-2 border-[#D9DCE3] bg-white text-base flex-[1_1_240px] min-w-0 max-w-[420px]"
          />
          <p className="ml-auto text-gris" aria-live="polite">
            <strong className="text-ink">{fmt(filteredDoctors.length)} {filteredDoctors.length === 1 ? 'médico' : 'médicos'}</strong>
            {selectedCity !== 'Todas' ? ` en ${selectedCity}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setSelectedSpecialty('Todas')} aria-pressed={selectedSpecialty === 'Todas'} className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold ${selectedSpecialty === 'Todas' ? 'bg-ink text-white' : 'bg-niebla hover:bg-[#E2E5EE]'}`}>
            Todas las especialidades
          </button>
          {topSpecialties.map(([sp, n]) => (
            <button key={sp} type="button" onClick={() => setSelectedSpecialty(selectedSpecialty === sp ? 'Todas' : sp)} aria-pressed={selectedSpecialty === sp} className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold ${selectedSpecialty === sp ? 'bg-ink text-white' : 'bg-niebla hover:bg-[#E2E5EE]'}`}>
              {sp} <span className={selectedSpecialty === sp ? 'text-white/70 font-normal' : 'text-gris font-normal'}>{n}</span>
            </button>
          ))}
          <label className="sr-only" htmlFor="doc-spec">Otra especialidad</label>
          <select
            id="doc-spec"
            value={topSpecialties.some(([sp]) => sp === selectedSpecialty) || selectedSpecialty === 'Todas' ? '' : selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value || 'Todas')}
            className="min-h-[44px] pl-4 pr-9 rounded-full bg-niebla text-[15px] font-semibold"
          >
            <option value="">Otra especialidad…</option>
            {specialties.filter((sp) => sp !== 'Todas').map((sp) => (
              <option key={sp} value={sp}>{sp}</option>
            ))}
          </select>
        </div>
      </section>

      {/* Resultados + columna de ayuda */}
      <section className="flex flex-wrap gap-5 sm:gap-6 items-start">
        <div className="flex-[999_1_600px] min-w-0">
          {filteredDoctors.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {filteredDoctors.slice(0, visibleCount).map((doc) => {
                const primaryKupa = doc.kupot[0] || 'Clalit';
                const cleanPhone = (doc.phone || '').replace(/[^0-9*]/g, '');
                const callNumber = cleanPhone || KUPA_PHONE[primaryKupa];
                return (
                  <li key={doc.id} className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[26px] bg-[#F4F5F9] p-5 sm:px-6">
                    <span aria-hidden="true" className={`dsp shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-2xl ${KUPA_TILE[primaryKupa] || 'bg-niebla'}`} style={{ fontStretch: '75%' }}>
                      {initials(doc.name)}
                    </span>
                    <div className="flex-[1_1_240px] min-w-0">
                      <h3 className="text-xl font-bold leading-tight">{doc.name}</h3>
                      <p className="text-[#3F3D56]">{doc.specialty}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {doc.kupot.map((k) => (
                          <span key={k} className={`text-[13px] font-semibold px-2.5 py-1 rounded-full ${KUPA_TILE[k] || 'bg-white'}`}>{k}</span>
                        ))}
                        <span className="text-[13px] font-semibold px-2.5 py-1 rounded-full bg-white text-[#136B45]">Habla español</span>
                        <span className="text-[13px] px-2.5 py-1 rounded-full bg-white text-[#3F3D56]">{normalizeCity(doc.city)}</span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                      {callNumber && (
                        <a href={`tel:${callNumber}`} className="flex-1 sm:flex-none min-h-[48px] px-5 py-2 inline-flex items-center justify-center gap-2 rounded-full bg-ink text-white font-semibold text-center leading-tight sm:whitespace-nowrap">
                          <Phone className="w-4 h-4" aria-hidden="true" />
                          {cleanPhone ? `Llamar ${doc.phone}` : `Llamar a ${primaryKupa} ${KUPA_PHONE[primaryKupa]}`}
                        </a>
                      )}
                      {doc.officialLink && (
                        <a href={doc.officialLink} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none min-h-[48px] px-5 inline-flex items-center justify-center gap-2 rounded-full bg-white font-semibold whitespace-nowrap">
                          Ficha oficial <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-[28px] bg-sabra p-8">
              <p className="dsp text-4xl mb-3">No hay médicos con esos filtros</p>
              <p className="mb-5">Prueba con otra Kupá, con todas las ciudades o con otra especialidad.</p>
              <button
                type="button"
                onClick={() => { setSelectedKupa('Todas'); setSelectedCity('Todas'); setSelectedSpecialty('Todas'); setSearchTerm(''); }}
                className="min-h-[48px] px-6 rounded-full bg-ink text-white font-bold"
              >
                Ver todos los médicos
              </button>
            </div>
          )}
          {visibleCount < filteredDoctors.length && (
            <div className="text-center pt-5">
              <button type="button" onClick={() => setVisibleCount((prev) => prev + 12)} className="min-h-[52px] px-7 rounded-full border-2 border-ink font-semibold">
                Ver {Math.min(12, filteredDoctors.length - visibleCount)} más ({fmt(filteredDoctors.length - visibleCount)} restantes)
              </button>
            </div>
          )}
        </div>

        <aside className="flex-[1_1_320px] min-w-0 flex flex-col gap-4">
          <div className="rounded-[28px] bg-ink text-white p-6 sm:p-7">
            <p className="dsp text-[2.6rem] mb-4">Antes de ir</p>
            <ol className="flex flex-col gap-3.5 text-[15px] leading-snug">
              <li className="flex gap-3"><span className="dsp text-sabra text-2xl w-5 shrink-0">1</span><span>Llama o mira la ficha oficial: los médicos cambian de clínica.</span></li>
              <li className="flex gap-3"><span className="dsp text-sabra text-2xl w-5 shrink-0">2</span><span>Pide turno por la línea de tu Kupá: Clalit {KUPA_PHONE.Clalit}, Maccabi {KUPA_PHONE.Maccabi}, Meuhedet {KUPA_PHONE.Meuhedet} y Leumit {KUPA_PHONE.Leumit}.</span></li>
              <li className="flex gap-3"><span className="dsp text-sabra text-2xl w-5 shrink-0">3</span><span>Lleva tu Teudat Zehut o la tarjeta de la Kupá.</span></li>
            </ol>
          </div>
          <div className="rounded-[28px] bg-lavanda p-6">
            <p className="font-bold text-lg mb-4">Dónde hay más médicos en español</p>
            <ul className="flex flex-col">
              {topCities.map(([city, n]) => (
                <li key={city}>
                  <button type="button" onClick={() => setSelectedCity(city)} className="w-full min-h-[44px] grid grid-cols-[110px_1fr_34px] items-center gap-2.5 text-[15px] text-left">
                    <span className="truncate">{city}</span>
                    <span className="h-3 rounded-full bg-white overflow-hidden"><span className="block h-full rounded-full bg-mar" style={{ width: `${(n / maxCity) * 100}%` }} /></span>
                    <span className="text-right font-semibold">{n}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {SUBMISSIONS_ENABLED && (
            <div className="rounded-[28px] bg-sabra p-6">
              <p className="dsp text-4xl mb-2">¿Falta tu médico?</p>
              <p className="mb-4 text-[15px]">Si conoces a un médico que atiende en español y no está acá, recomiéndalo. Lo verificamos en la ficha oficial antes de sumarlo.</p>
              <button type="button" onClick={openAddDoctorModal} className="min-h-[48px] px-5 rounded-full bg-ink text-white font-semibold">Recomendar un médico</button>
            </div>
          )}
        </aside>
      </section>

      {/* Modal para Recomendar Médico */}
      {SUBMISSIONS_ENABLED && modalMode && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-black/10 my-8">
            <div className="flex items-start justify-between border-b border-black/5 pb-3">
              <div>
                <span className="text-xs font-bold text-[#1F5F8B] bg-[#1F5F8B]/10 px-2.5 py-0.5 rounded-full">
                  Aporte Comunitario
                </span>
                <h3 className="text-xl font-extrabold text-[#0E2559] mt-1.5">
                  Recomendar un Médico que Habla Español
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Completá los datos reales del profesional para que otros Olim puedan encontrarlo.
                </p>
              </div>
              <button
                onClick={closeModal}
                className="text-slate-500 hover:text-slate-700 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-950">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Normas de Convivencia y Moderación (Lashon Hará):</span>
              </div>
              <p className="text-[11.5px] leading-relaxed">
                Para cuidar a la comunidad, <strong>no se admiten insultos personales ni descalificaciones</strong>. Describí hechos concretos de tu experiencia: claridad en español y predisposición.
              </p>
            </div>

            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre Completo del Médico <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Dra. Helena Honigman"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F5F8B] focus:bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Especialidad <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Medicina Familiar, Pediatría..."
                    value={doctorSpecialty}
                    onChange={(e) => setDoctorSpecialty(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F5F8B] focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ciudad / Localidad <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Tel Aviv-Yafo, Netanya..."
                    value={doctorCity}
                    onChange={(e) => setDoctorCity(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F5F8B] focus:bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Dirección <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Snif Central, Dizengoff..."
                    value={doctorAddress}
                    onChange={(e) => setDoctorAddress(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F5F8B] focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Teléfono de Contacto (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej: *3555 o 03-6170700"
                  value={doctorPhone}
                  onChange={(e) => setDoctorPhone(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F5F8B] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kupot que Acepta
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {AVAILABLE_KUPOT.map((k) => {
                    const isSelected = selectedKupot.includes(k);
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleKupaToggle(k)}
                        className={`min-h-[36px] px-3.5 py-1 text-xs rounded-xl border transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#1F5F8B] text-white border-[#1F5F8B] font-bold'
                            : 'bg-slate-50 text-slate-700 border-black/10 hover:bg-slate-100 font-semibold'
                        }`}
                      >
                        {k}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ficha Oficial (Opcional - enlace a la cartilla)
                </label>
                <input
                  type="url"
                  placeholder="Ej: https://www.clalit.co.il/... o https://www.maccabi4u.co.il/..."
                  value={doctorOfficialLink}
                  onChange={(e) => setDoctorOfficialLink(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F5F8B] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tu Nombre o Apodo (como Olé)
                </label>
                <input
                  type="text"
                  placeholder="Ej: Joni"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F5F8B] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Comentario Libre de tu Experiencia <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Contá cómo fue la atención, el nivel de español y si te resultó útil para tu consulta..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F5F8B] focus:bg-white"
                  required
                />
              </div>

              {moderationFeedback && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs ${
                    moderationFeedback.isAllowed && !moderationFeedback.flagged
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    {moderationFeedback.isAllowed && !moderationFeedback.flagged ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Comentario Aprobado por el Filtro Lashon Hará</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-600" />
                        <span>Comentario Bloqueado por Ley de Difamación</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed">{moderationFeedback.reason}</p>

                  {moderationFeedback.suggestedRewrite && moderationFeedback.flagged && (
                    <div className="mt-2.5 pt-2 border-t border-rose-200/60 bg-white/70 p-2.5 rounded-xl">
                      <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#1F5F8B]" />
                        Versión Factual Sugerida:
                      </p>
                      <p className="text-xs text-slate-800 italic mt-1">
                        "{moderationFeedback.suggestedRewrite}"
                      </p>
                      <button
                        onClick={applySuggestedRewrite}
                        className="mt-2 text-xs font-bold bg-[#1F5F8B] text-white px-3 py-1.5 rounded-lg hover:bg-[#194c70] transition"
                      >
                        Adoptar esta redacción factual
                      </button>
                    </div>
                  )}
                </div>
              )}

              {submissionSuccess && (
                <div className="p-3.5 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-2xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    ¡Gracias! Lo vamos a revisar en la ficha oficial de su Kupá antes de publicarlo.
                  </span>
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-black/5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleTestOrSubmit(false)}
                disabled={!commentText.trim() || isCheckingModeration}
                className="text-xs font-semibold text-slate-600 hover:text-[#1F5F8B] flex items-center gap-1 disabled:opacity-50 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#1F5F8B]" />
                {isCheckingModeration ? 'Verificando...' : 'Verificar Filtro'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-[44px] px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={() => handleTestOrSubmit(true)}
                  disabled={!commentText.trim() || isCheckingModeration}
                  className="min-h-[44px] px-5 text-xs font-bold bg-[#1F5F8B] text-white hover:bg-[#194c70] rounded-xl shadow-2xs transition disabled:opacity-50 cursor-pointer"
                >
                  Publicar Recomendación
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorsDirectory;
