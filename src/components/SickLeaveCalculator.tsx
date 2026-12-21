import React, { useState } from 'react';
import { 
  AlertTriangle,
  ArrowRight,
  BriefcaseMedical
} from 'lucide-react';
import { SourceBadge } from './SourceBadge';

export interface SickLeaveCalculatorProps {
  onNavigateToTab?: (tabId: string) => void;
}

export const SickLeaveCalculator: React.FC<SickLeaveCalculatorProps> = ({ onNavigateToTab }) => {
  const [calculationMode, setCalculationMode] = useState<'monthly' | 'daily'>('monthly');
  const [monthlySalary, setMonthlySalary] = useState<number>(8500);
  const [dailyRate, setDailyRate] = useState<number>(386);
  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState<number>(22);
  const [absenceDays, setAbsenceDays] = useState<number>(5);
  const [monthsWorked, setMonthsWorked] = useState<number>(4);

  // Días acumulados: 1,5 días por mes trabajado (máximo 90 días por ley)
  const accumulatedDays = Math.min(90, Math.floor(monthsWorked * 1.5 * 10) / 10);

  // Base daily wage calculation
  const baseDaily = calculationMode === 'monthly'
    ? Math.floor(monthlySalary / (workingDaysPerMonth || 22))
    : dailyRate;

  const halfDaily = Math.floor(baseDaily * 0.5);

  // Calculation per day:
  // Day 1: 0%
  // Days 2 & 3: 50%
  // Days 4+: 100%
  // Any day beyond accumulated days: 0%
  const dayBreakdown: { day: number; percentage: number; amount: number; isCovered: boolean }[] = [];
  let totalPayable = 0;

  for (let i = 1; i <= absenceDays; i++) {
    const isCovered = i <= accumulatedDays;
    let pct = 0;
    let amount = 0;

    if (isCovered) {
      if (i === 1) {
        pct = 0;
        amount = 0;
      } else if (i === 2 || i === 3) {
        pct = 50;
        amount = halfDaily;
      } else {
        pct = 100;
        amount = baseDaily;
      }
      totalPayable += amount;
    } else {
      pct = 0;
      amount = 0;
    }

    dayBreakdown.push({
      day: i,
      percentage: pct,
      amount,
      isCovered,
    });
  }

  const coveredDays = dayBreakdown.filter((d) => d.isCovered);
  const sum = (arr: typeof dayBreakdown) => arr.reduce((t, d) => t + d.amount, 0);
  const groups = [
    { label: 'Día 1', pct: 0, color: '#C0392B', days: coveredDays.filter((d) => d.day === 1).length, amount: 0 },
    { label: 'Días 2 y 3', pct: 50, color: '#E8A33D', days: coveredDays.filter((d) => d.day === 2 || d.day === 3).length, amount: sum(coveredDays.filter((d) => d.day === 2 || d.day === 3)) },
    { label: 'Desde el día 4', pct: 100, color: '#2A7050', days: coveredDays.filter((d) => d.day >= 4).length, amount: sum(coveredDays.filter((d) => d.day >= 4)) },
    { label: 'Sin días acumulados', pct: 0, color: '#C0392B', days: dayBreakdown.length - coveredDays.length, amount: 0 },
  ];

  const potentialFullIncome = absenceDays * baseDaily;
  const lostIncome = potentialFullIncome - totalPayable;

  const fmt = (n: number) => n.toLocaleString('es-AR');
  const inl = 'no-spin dsp inline-block mx-1 px-1.5 py-0.5 rounded-[12px] bg-white text-mar text-center border-b-4 border-mar focus:outline-none focus:ring-2 focus:ring-mar';
  const tile = (d: { day: number; percentage: number; isCovered: boolean }) =>
    !d.isCovered || d.percentage === 0 ? 'bg-[#FFE3E5] text-mada' : d.percentage === 50 ? 'bg-sabra' : 'bg-verde text-white';
  const fmtDays = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <section aria-label="Calculadora" className="rounded-[28px] sm:rounded-[36px] bg-lavanda p-6 sm:p-12">
        <p className="mb-3 text-sm font-semibold text-mar">Calculadora según la Ley de Pago por Enfermedad (1976)</p>
        <h1 className="dsp text-[clamp(3rem,7.4vw,7.5rem)]">Me enfermé.<br />¿Cuánto cobro?</h1>
        <p className="mt-6 text-xl sm:text-3xl leading-[1.9] max-w-[34ch] sm:max-w-[38ch]">
          {calculationMode === 'monthly' ? (<>
            Gano<input type="number" inputMode="numeric" aria-label="Sueldo bruto mensual en shekels" value={monthlySalary || ''} onChange={(e) => setMonthlySalary(Math.max(0, Number(e.target.value)))} className={`${inl} w-[3.3em]`} /><span className="sh">₪</span> brutos por mes, trabajo
            <input type="number" inputMode="numeric" aria-label="Días laborales por mes" value={workingDaysPerMonth || ''} onChange={(e) => setWorkingDaysPerMonth(Math.max(1, Number(e.target.value)))} className={`${inl} w-[1.9em]`} />días al mes,
          </>) : (<>
            Cobro<input type="number" inputMode="numeric" aria-label="Jornal diario bruto en shekels" value={dailyRate || ''} onChange={(e) => setDailyRate(Math.max(0, Number(e.target.value)))} className={`${inl} w-[2.6em]`} /><span className="sh">₪</span> brutos por día,
          </>)}{' '}
          el médico me dio<input type="number" inputMode="numeric" min={1} max={30} aria-label="Días de reposo (ishur majalá)" value={absenceDays || ''} onChange={(e) => setAbsenceDays(Math.max(1, Math.min(30, Number(e.target.value))))} className={`${inl} w-[1.9em]`} />días de reposo y llevo
          <input type="number" inputMode="numeric" min={0} max={60} aria-label="Meses trabajando en la empresa" value={monthsWorked || ''} onChange={(e) => setMonthsWorked(Math.max(0, Number(e.target.value)))} className={`${inl} w-[1.9em]`} />meses en la empresa.
        </p>
        <button type="button" onClick={() => setCalculationMode(calculationMode === 'monthly' ? 'daily' : 'monthly')} className="mt-4 min-h-[44px] text-[15px] font-semibold underline underline-offset-4">
          {calculationMode === 'monthly' ? '¿Cobras por día? Pon tu jornal diario' : '¿Cobras por mes? Pon tu sueldo mensual'}
        </button>
      </section>

      <div aria-live="polite" className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-7">
        <div className="rounded-[28px] sm:rounded-[36px] bg-verde text-white p-6 sm:p-9">
          <p className="font-semibold">Cobras por ley</p>
          <p className="dsp text-[clamp(3.6rem,8vw,6.5rem)] leading-none mt-3">{fmt(totalPayable)} <span className="sh">₪</span></p>
        </div>
        <div className="rounded-[28px] sm:rounded-[36px] bg-[#FFE3E5] text-mada p-6 sm:p-9">
          <p className="font-semibold">Pierdes</p>
          <p className="dsp text-[clamp(3.6rem,8vw,6.5rem)] leading-none mt-3">{fmt(lostIncome)} <span className="sh">₪</span></p>
        </div>
      </div>

      <section aria-labelledby="dias" className="rounded-[28px] sm:rounded-[36px] bg-niebla p-6 sm:p-9">
        <h2 id="dias" className="font-bold text-lg mb-4">Tus {absenceDays} {absenceDays === 1 ? 'día' : 'días'} de reposo, uno por uno</h2>
        <ol className="grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))' }}>
          {dayBreakdown.map((d) => (
            <li key={d.day} className={`rounded-[18px] p-4 ${tile(d)}`}>
              <p className="text-sm font-semibold">Día {d.day}</p>
              <p className="dsp text-4xl mt-1">{d.isCovered ? `${d.percentage}%` : '0%'}</p>
              <p className="text-sm font-semibold mt-1">{fmt(d.amount)} ₪</p>
              {!d.isCovered && <p className="text-xs mt-1">Sin días acumulados</p>}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[15px] text-gris">Día 1 sin pago, días 2 y 3 al 50%, y desde el día 4 al 100%.</p>
      </section>

      <div className="flex flex-wrap gap-5 sm:gap-7">
        <button type="button" onClick={() => onNavigateToTab?.('bituaj')} className="flex-[1_1_340px] text-left rounded-[28px] sm:rounded-[36px] bg-ink text-white p-6 sm:p-9 flex flex-wrap items-center gap-6 hover:bg-ink-2">
          <span className="dsp text-[clamp(4rem,9vw,6rem)] text-sabra leading-none">75%</span>
          <span className="flex-1 min-w-[200px]">
            <span className="block text-xl font-bold">¿Te lesionaste trabajando?</span>
            <span className="block mt-1 text-[#C9CCD6]">Ahí paga el Bituaj Leumi: el 75% desde el día siguiente. <span className="text-sabra underline underline-offset-4 font-semibold">Ver accidente de trabajo</span></span>
          </span>
        </button>
        <div className="flex-[1_1_300px] rounded-[28px] sm:rounded-[36px] bg-sabra p-6 sm:p-9">
          <p className="dsp text-[clamp(3.4rem,7vw,5rem)] leading-none">{fmtDays(accumulatedDays)} {accumulatedDays === 1 ? 'día' : 'días'}</p>
          <p className="mt-3 text-[15px]">Es lo que acumulaste con {monthsWorked} {monthsWorked === 1 ? 'mes' : 'meses'} en la empresa. Solo cobras los días que tienes acumulados: 1,5 por mes, hasta 90.</p>
        </div>
      </div>

      <SourceBadge organismo="Ley de Dmei Majalá 1976 · texto oficial" sitio="btl.gov.il" fecha="revisado nov 2026" />
    </div>
  );
};
export default SickLeaveCalculator;
