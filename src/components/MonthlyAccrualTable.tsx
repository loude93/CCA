import React from 'react';
import { MonthlyAccrual, CalculationConfig } from '../types';
import { formatCurrency } from '../utils/calculations';

interface MonthlyAccrualTableProps {
  monthlyAccruals: MonthlyAccrual[];
  config: CalculationConfig;
}

export const MonthlyAccrualTable: React.FC<MonthlyAccrualTableProps> = ({ monthlyAccruals, config }) => {
  const formatMonth = (monthString: string) => {
    const date = new Date(monthString + '-01');
    return date.toLocaleDateString('fr-MA', { year: 'numeric', month: 'long' });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Tableau d'Accrue Mensuelle Consolidé</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Mois
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Intérêts HT A
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Intérêts HT B
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                TVA A
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                TVA B
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                RAS Totale
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Net Mensuel
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {monthlyAccruals.map((accrual, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {formatMonth(accrual.month)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(accrual.totalInterestsHT * (config.splitMode === 'global' ? config.globalSplitA : 50) / 100)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(accrual.totalInterestsHT * (config.splitMode === 'global' ? config.globalSplitB : 50) / 100)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(accrual.totalTVA * (config.splitMode === 'global' ? config.globalSplitA : 50) / 100)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(accrual.totalTVA * (config.splitMode === 'global' ? config.globalSplitB : 50) / 100)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(accrual.totalRAS)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {formatCurrency(accrual.totalNet)}
                </td>
              </tr>
            ))}
            <tr className="bg-gray-100 font-semibold">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                Total
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(monthlyAccruals.reduce((sum, a) => sum + a.totalInterestsHT, 0) * (config.splitMode === 'global' ? config.globalSplitA : 50) / 100)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(monthlyAccruals.reduce((sum, a) => sum + a.totalInterestsHT, 0) * (config.splitMode === 'global' ? config.globalSplitB : 50) / 100)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(monthlyAccruals.reduce((sum, a) => sum + a.totalTVA, 0) * (config.splitMode === 'global' ? config.globalSplitA : 50) / 100)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(monthlyAccruals.reduce((sum, a) => sum + a.totalTVA, 0) * (config.splitMode === 'global' ? config.globalSplitB : 50) / 100)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(monthlyAccruals.reduce((sum, a) => sum + a.totalRAS, 0))}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(monthlyAccruals.reduce((sum, a) => sum + a.totalNet, 0))}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
