import React from 'react';
import { GlobalMetrics } from '../types';
import { formatCurrency } from '../utils/calculations';
import { TrendingUp, DollarSign, Percent, Receipt, Calculator } from 'lucide-react';

interface MetricsCardsProps {
  metrics: GlobalMetrics;
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({ metrics }) => {
  const cards = [
    {
      title: 'Capital Total',
      value: formatCurrency(metrics.totalCapital),
      icon: DollarSign,
      color: 'bg-blue-500'
    },
    {
      title: 'Intérêts HT',
      value: formatCurrency(metrics.totalInterestsHT),
      icon: TrendingUp,
      color: 'bg-green-500'
    },
    {
      title: 'TVA',
      value: formatCurrency(metrics.totalTVA),
      icon: Percent,
      color: 'bg-purple-500'
    },
    {
      title: 'RAS Totale',
      value: formatCurrency(metrics.totalRAS),
      icon: Receipt,
      color: 'bg-orange-500'
    },
    {
      title: 'Net Final',
      value: formatCurrency(metrics.totalNet),
      icon: Calculator,
      color: 'bg-indigo-500'
    },
    {
      title: 'Total à rembourser',
      value: formatCurrency(metrics.totalToReimburse),
      icon: TrendingUp,
      color: 'bg-red-500'
    }
  ];

  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{card.title}</p>
                <p className="text-xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`p-2 rounded-lg ${card.color} bg-opacity-10`}>
                <Icon className={`w-5 h-5 ${card.color.replace('bg-', 'text-')}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
