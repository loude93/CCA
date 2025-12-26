export interface Injection {
  id: string;
  date: string;
  amount: number;
  splitA: number; // percentage for associate A
  splitB: number; // percentage for associate B
  typeA: 'PM' | 'PP'; // Personne Morale / Personne Physique
  typeB: 'PM' | 'PP';
}

export interface CalculationConfig {
  endDate: string;
  snapToEndOfMonth: boolean;
  calculationBase: 'monthly' | 'daily';
  annualInterestRate: number;
  tvaRate: number;
  rasRatePM: number;
  rasRatePP: number;
  splitMode: 'global' | 'variable';
  globalSplitA: number;
  globalSplitB: number;
  globalTypeA: 'PM' | 'PP';
  globalTypeB: 'PM' | 'PP';
}

export interface CalculationResult {
  injection: Injection;
  duration: number;
  interestsHT: number;
  tva: number;
  rasA: number;
  rasB: number;
  netA: number;
  netB: number;
  totalNet: number;
}

export interface MonthlyAccrual {
  month: string;
  totalInterestsHT: number;
  totalTVA: number;
  totalRAS: number;
  totalNet: number;
}

export interface GlobalMetrics {
  totalCapital: number;
  totalInterestsHT: number;
  totalTVA: number;
  totalRAS: number;
  totalNet: number;
  totalToReimburse: number;
}
