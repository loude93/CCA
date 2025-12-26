import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CalculationResult } from '../types';
import { formatCurrency } from '../utils/calculations';

interface ChartsProps {
  results: CalculationResult[];
}

export const Charts: React.FC<ChartsProps> = ({ results }) => {
  const chartData = results.map((result, index) => ({
    name: `Injection ${index + 1}`,
    netA: result.netA,
    netB: result.netB,
    total: result.totalNet
  }));

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition des intérêts par part</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis tickFormatter={(value) => `${value / 1000}k`} />
          <Tooltip 
            formatter={(value) => formatCurrency(value as number)}
            labelStyle={{ color: '#374151' }}
          />
          <Legend />
          <Bar dataKey="netA" fill="#3B82F6" name="Part A" />
          <Bar dataKey="netB" fill="#10B981" name="Part B" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
