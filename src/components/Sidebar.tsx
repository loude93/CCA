import React from 'react';
import { CalculationConfig, Injection } from '../types';

interface SidebarProps {
  config: CalculationConfig;
  onConfigChange: (config: CalculationConfig) => void;
  injections: Injection[];
  onInjectionsChange: (injections: Injection[]) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  config,
  onConfigChange,
  injections,
  onInjectionsChange
}) => {
  const handleConfigChange = (key: keyof CalculationConfig, value: any) => {
    onConfigChange({ ...config, [key]: value });
  };

  const addInjection = () => {
    const newInjection: Injection = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      amount: 100000,
      splitA: 50,
      splitB: 50,
      typeA: 'PM',
      typeB: 'PP'
    };
    onInjectionsChange([...injections, newInjection]);
  };

  const removeInjection = (id: string) => {
    onInjectionsChange(injections.filter(i => i.id !== id));
  };

  const updateInjection = (id: string, field: keyof Injection, value: any) => {
    onInjectionsChange(injections.map(i => 
      i.id === id ? { ...i, [field]: value } : i
    ));
  };

  const handleCSVImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const lines = text.split('\n');
        const newInjections: Injection[] = [];
        
        lines.slice(1).forEach((line, index) => {
          if (line.trim()) {
            const [date, amount, splitA, splitB, typeA, typeB] = line.split(',');
            newInjections.push({
              id: `csv-${index}`,
              date: date.trim(),
              amount: parseFloat(amount),
              splitA: parseFloat(splitA),
              splitB: parseFloat(splitB),
              typeA: typeA.trim() as 'PM' | 'PP',
              typeB: typeB.trim() as 'PM' | 'PP'
            });
          }
        });
        
        onInjectionsChange([...injections, ...newInjections]);
      };
      reader.readAsText(file);
    }
  };

  return (
    <aside className="w-80 bg-slate-900 text-white h-full overflow-y-auto">
      <div className="p-6">
        <h2 className="text-lg font-semibold mb-6">Configuration</h2>
        
        {/* Période de Remboursement */}
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-300">Période de Remboursement</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Date de fin</label>
              <input
                type="date"
                value={config.endDate}
                onChange={(e) => handleConfigChange('endDate', e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm"
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="snapToEnd"
                checked={config.snapToEndOfMonth}
                onChange={(e) => handleConfigChange('snapToEndOfMonth', e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="snapToEnd" className="text-xs text-gray-300">
                Snap to end of month
              </label>
            </div>
          </div>
        </div>

        {/* Base de Calcul */}
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-300">Base de Calcul</h3>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                value="monthly"
                checked={config.calculationBase === 'monthly'}
                onChange={(e) => handleConfigChange('calculationBase', e.target.value)}
                className="mr-2"
              />
              <span className="text-sm">Mensuelle (C * t * n / 12)</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="daily"
                checked={config.calculationBase === 'daily'}
                onChange={(e) => handleConfigChange('calculationBase', e.target.value)}
                className="mr-2"
              />
              <span className="text-sm">Journalière (C * t * d / 360)</span>
            </label>
          </div>
        </div>

        {/* Taux et Fiscalité */}
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-300">Taux et Fiscalité</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Taux d'intérêt annuel: {config.annualInterestRate}%
              </label>
              <input
                type="range"
                min="1"
                max="15"
                step="0.1"
                value={config.annualInterestRate}
                onChange={(e) => handleConfigChange('annualInterestRate', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Taux TVA (%)</label>
              <input
                type="number"
                value={config.tvaRate}
                onChange={(e) => handleConfigChange('tvaRate', parseFloat(e.target.value))}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Taux RAS PM (%)</label>
              <input
                type="number"
                value={config.rasRatePM}
                onChange={(e) => handleConfigChange('rasRatePM', parseFloat(e.target.value))}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Taux RAS PP (%)</label>
              <input
                type="number"
                value={config.rasRatePP}
                onChange={(e) => handleConfigChange('rasRatePP', parseFloat(e.target.value))}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm"
              />
            </div>
          </div>
        </div>

        {/* Mode Split */}
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-300">Mode Split</h3>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                value="global"
                checked={config.splitMode === 'global'}
                onChange={(e) => handleConfigChange('splitMode', e.target.value)}
                className="mr-2"
              />
              <span className="text-sm">Global</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="variable"
                checked={config.splitMode === 'variable'}
                onChange={(e) => handleConfigChange('splitMode', e.target.value)}
                className="mr-2"
              />
              <span className="text-sm">Variable</span>
            </label>
          </div>
        </div>

        {/* Configuration Globale (si mode global) */}
        {config.splitMode === 'global' && (
          <div className="mb-6">
            <h3 className="text-sm font-medium mb-3 text-gray-300">Configuration Globale</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Split A (%)</label>
                  <input
                    type="number"
                    value={config.globalSplitA}
                    onChange={(e) => handleConfigChange('globalSplitA', parseFloat(e.target.value))}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Split B (%)</label>
                  <input
                    type="number"
                    value={config.globalSplitB}
                    onChange={(e) => handleConfigChange('globalSplitB', parseFloat(e.target.value))}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 rounded text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Type A</label>
                  <select
                    value={config.globalTypeA}
                    onChange={(e) => handleConfigChange('globalTypeA', e.target.value)}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 rounded text-sm"
                  >
                    <option value="PM">PM</option>
                    <option value="PP">PP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Type B</label>
                  <select
                    value={config.globalTypeB}
                    onChange={(e) => handleConfigChange('globalTypeB', e.target.value)}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 rounded text-sm"
                  >
                    <option value="PM">PM</option>
                    <option value="PP">PP</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Gestion des Injections */}
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-300">Gestion des Injections</h3>
          <div className="space-y-3">
            <button
              onClick={addInjection}
              className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-medium transition-colors"
            >
              Ajouter une injection
            </button>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Importer CSV</label>
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVImport}
                className="w-full text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-slate-700 file:text-white hover:file:bg-slate-600"
              />
            </div>
          </div>
        </div>

        {/* Liste des Injections */}
        <div>
          <h3 className="text-sm font-medium mb-3 text-gray-300">Injections ({injections.length})</h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {injections.map((injection) => (
              <div key={injection.id} className="bg-slate-800 p-3 rounded text-xs">
                <div className="flex justify-between items-start mb-2">
                  <input
                    type="date"
                    value={injection.date}
                    onChange={(e) => updateInjection(injection.id, 'date', e.target.value)}
                    className="px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs font-medium"
                  />
                  <button
                    onClick={() => removeInjection(injection.id)}
                    className="text-red-400 hover:text-red-300"
                  >
                    ×
                  </button>
                </div>
                <div className="space-y-1">
                  <input
                    type="number"
                    value={injection.amount}
                    onChange={(e) => updateInjection(injection.id, 'amount', parseFloat(e.target.value))}
                    className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded"
                    placeholder="Montant"
                  />
                  {config.splitMode === 'variable' && (
                    <div className="grid grid-cols-2 gap-1">
                      <input
                        type="number"
                        value={injection.splitA}
                        onChange={(e) => updateInjection(injection.id, 'splitA', parseFloat(e.target.value))}
                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded"
                        placeholder="%A"
                      />
                      <input
                        type="number"
                        value={injection.splitB}
                        onChange={(e) => updateInjection(injection.id, 'splitB', parseFloat(e.target.value))}
                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded"
                        placeholder="%B"
                      />
                    </div>
                  )}
                  {config.splitMode === 'variable' && (
                    <div className="grid grid-cols-2 gap-1">
                      <select
                        value={injection.typeA}
                        onChange={(e) => updateInjection(injection.id, 'typeA', e.target.value)}
                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs"
                      >
                        <option value="PM">PM</option>
                        <option value="PP">PP</option>
                      </select>
                      <select
                        value={injection.typeB}
                        onChange={(e) => updateInjection(injection.id, 'typeB', e.target.value)}
                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs"
                      >
                        <option value="PM">PM</option>
                        <option value="PP">PP</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};
