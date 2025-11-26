import React from 'react';
import { AnalysisResult } from '../types';
import { Award, TrendingUp, BookOpen, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Props {
  results: AnalysisResult[];
}

const MultiComparison: React.FC<Props> = ({ results }) => {
  if (results.length === 0) return null;

  // Sort by score desc
  const sorted = [...results].sort((a, b) => b.overallScore - a.overallScore);
  const winner = sorted[0];

  const chartData = results.map(r => ({
    name: r.candidateInfo.name,
    综合得分: r.overallScore,
    技术能力: r.skills.technical,
    经验匹配: r.skills.experience,
    潜力: r.skills.potential
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Top Winner Card */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 rounded-xl border border-yellow-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-yellow-100 p-3 rounded-full text-yellow-600">
            <Award size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">最佳匹配: {winner.candidateInfo.name}</h3>
            <p className="text-sm text-gray-600">综合得分 {winner.overallScore} 分 · 推荐优先面试</p>
          </div>
        </div>
        <div className="text-right hidden md:block">
          <div className="text-sm text-gray-500">关键优势</div>
          <div className="font-medium text-gray-800">{winner.pros[0]}</div>
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
          <TrendingUp size={20} className="text-blue-500" /> 
          能力维度对比
        </h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip cursor={{ fill: '#f3f4f6' }} />
              <Legend />
              <Bar dataKey="综合得分" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="技术能力" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="经验匹配" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-600">候选人</th>
              <th className="p-4 font-semibold text-gray-600">得分</th>
              <th className="p-4 font-semibold text-gray-600">学历/学校</th>
              <th className="p-4 font-semibold text-gray-600">经验/年龄</th>
              <th className="p-4 font-semibold text-gray-600">核心评价</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map(r => (
              <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 font-medium text-gray-800">{r.candidateInfo.name}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded font-bold ${
                    r.overallScore >= 80 ? 'bg-green-100 text-green-700' :
                    r.overallScore >= 60 ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {r.overallScore}
                  </span>
                </td>
                <td className="p-4 text-gray-600">
                  <div className="flex items-center gap-1"><BookOpen size={14} /> {r.candidateInfo.education}</div>
                  <div className="text-xs text-gray-400 mt-1">{r.candidateInfo.school}</div>
                </td>
                <td className="p-4 text-gray-600">
                  <div className="flex items-center gap-1"><Clock size={14} /> {r.candidateInfo.yearsOfExperience}年</div>
                  <div className="text-xs text-gray-400 mt-1">{r.candidateInfo.age}岁</div>
                </td>
                <td className="p-4 text-gray-600 max-w-xs truncate" title={r.summary}>
                  {r.summary}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MultiComparison;
