import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MetricsCards } from './components/MetricsCards';
import { Charts } from './components/Charts';
import { DetailTable } from './components/DetailTable';
import { MonthlyAccrualTable } from './components/MonthlyAccrualTable';
import { ExportButtons } from './components/ExportButtons';
import { CalculationConfig, Injection, GlobalMetrics } from './types';
import { calculateInterests, calculateMonthlyAccrual } from './utils/calculations';

const defaultConfig: CalculationConfig = {
  endDate: new Date().toISOString().split('T')[0],
  snapToEndOfMonth: true,
  calculationBase: 'daily',
  annualInterestRate: 8,
  tvaRate: 10,
  rasRatePM: 30,
  rasRatePP: 15,
  splitMode: 'global',
  globalSplitA: 50,
  globalSplitB: 50,
  globalTypeA: 'PM',
  globalTypeB: 'PP'
};

function App() {
  const [config, setConfig] = useState<CalculationConfig>(defaultConfig);
  const [injections, setInjections] = useState<Injection[]>([]);

  const calculationResults = useMemo(() => {
    return injections.map(injection => calculateInterests(injection, config));
  }, [injections, config]);

  const monthlyAccruals = useMemo(() => {
    return calculateMonthlyAccrual(injections, calculationResults, config.endDate);
  }, [injections, calculationResults, config.endDate]);

  const globalMetrics: GlobalMetrics = useMemo(() => {
    const totalCapital = injections.reduce((sum, i) => sum + i.amount, 0);
    const totalInterestsHT = calculationResults.reduce((sum, r) => sum + r.interestsHT, 0);
    const totalTVA = calculationResults.reduce((sum, r) => sum + r.tva, 0);
    const totalRAS = calculationResults.reduce((sum, r) => sum + r.rasA + r.rasB, 0);
    const totalNet = calculationResults.reduce((sum, r) => sum + r.totalNet, 0);
    const totalToReimburse = totalCapital + totalInterestsHT + totalTVA;

    return {
      totalCapital,
      totalInterestsHT,
      totalTVA,
      totalRAS,
      totalNet,
      totalToReimburse
    };
  }, [injections, calculationResults]);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        config={config}
        onConfigChange={setConfig}
        injections={injections}
        onInjectionsChange={setInjections}
      />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {injections.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Bienvenue dans l'Analyseur de CCA Multicritères
              </h3>
              <p className="text-gray-600 mb-4">
                Ajoutez des injections depuis la barre latérale pour commencer vos calculs.
              </p>
              <p className="text-sm text-gray-500">
                MADE BY MAISSINE - Expert en fiscalité marocaine
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <MetricsCards metrics={globalMetrics} />
              
              <ExportButtons
                results={calculationResults}
                monthlyAccruals={monthlyAccruals}
                metrics={globalMetrics}
              />
              
              <Charts results={calculationResults} />
              
              <DetailTable results={calculationResults} config={config} />
              
              <MonthlyAccrualTable monthlyAccruals={monthlyAccruals} config={config} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
