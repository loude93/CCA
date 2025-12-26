import { Injection, CalculationConfig, CalculationResult, MonthlyAccrual } from '../types';

export const calculateDuration = (injectionDate: string, endDate: string, snapToEndOfMonth: boolean): number => {
  const start = new Date(injectionDate);
  const end = new Date(endDate);
  
  if (snapToEndOfMonth) {
    end.setMonth(end.getMonth() + 1);
    end.setDate(0);
  }
  
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

export const calculateMonthsBetween = (injectionDate: string, endDate: string, snapToEndOfMonth: boolean): number => {
  const start = new Date(injectionDate);
  const end = new Date(endDate);
  
  if (snapToEndOfMonth) {
    end.setMonth(end.getMonth() + 1);
    end.setDate(0);
  }
  
  // Calculate months difference (including both start and end months)
  const months = (end.getFullYear() - start.getFullYear()) * 12 + 
                 (end.getMonth() - start.getMonth()) + 1;
  
  return months;
};

export const calculateInterests = (
  injection: Injection,
  config: CalculationConfig
): CalculationResult => {
  const duration = calculateDuration(injection.date, config.endDate, config.snapToEndOfMonth);
  
  let interestsHT: number;
  if (config.calculationBase === 'monthly') {
    const months = calculateMonthsBetween(injection.date, config.endDate, config.snapToEndOfMonth);
    interestsHT = (injection.amount * config.annualInterestRate * months) / 100 / 12;
  } else {
    interestsHT = (injection.amount * config.annualInterestRate * duration) / 100 / 360;
  }
  
  const tva = interestsHT * (config.tvaRate / 100);
  
  const splitA = config.splitMode === 'global' ? config.globalSplitA : injection.splitA;
  const splitB = config.splitMode === 'global' ? config.globalSplitB : injection.splitB;
  
  const typeA = config.splitMode === 'global' ? config.globalTypeA : injection.typeA;
  const typeB = config.splitMode === 'global' ? config.globalTypeB : injection.typeB;
  
  const rasRateA = typeA === 'PM' ? config.rasRatePM : config.rasRatePP;
  const rasRateB = typeB === 'PM' ? config.rasRatePM : config.rasRatePP;
  
  const interestsA = interestsHT * (splitA / 100);
  const interestsB = interestsHT * (splitB / 100);
  
  const rasA = interestsA * (rasRateA / 100);
  const rasB = interestsB * (rasRateB / 100);
  
  const netA = (interestsA + tva * (splitA / 100)) - rasA;
  const netB = (interestsB + tva * (splitB / 100)) - rasB;
  
  return {
    injection,
    duration,
    interestsHT,
    tva,
    rasA,
    rasB,
    netA,
    netB,
    totalNet: netA + netB
  };
};

export const calculateMonthlyAccrual = (
  injections: Injection[],
  results: CalculationResult[],
  endDate: string
): MonthlyAccrual[] => {
  const monthlyMap = new Map<string, MonthlyAccrual>();
  
  const start = new Date(Math.min(...injections.map(i => new Date(i.date).getTime())));
  const end = new Date(endDate);
  
  for (let d = new Date(start); d <= end; d.setMonth(d.getMonth() + 1)) {
    const monthKey = d.toISOString().slice(0, 7);
    monthlyMap.set(monthKey, {
      month: monthKey,
      totalInterestsHT: 0,
      totalTVA: 0,
      totalRAS: 0,
      totalNet: 0
    });
  }
  
  results.forEach(result => {
    const injectionDate = new Date(result.injection.date);
    const monthKey = injectionDate.toISOString().slice(0, 7);
    
    const existing = monthlyMap.get(monthKey);
    if (existing) {
      existing.totalInterestsHT += result.interestsHT;
      existing.totalTVA += result.tva;
      existing.totalRAS += result.rasA + result.rasB;
      existing.totalNet += result.totalNet;
    }
  });
  
  return Array.from(monthlyMap.values()).sort((a, b) => a.month.localeCompare(b.month));
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: 'MAD',
    minimumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('fr-MA');
};
