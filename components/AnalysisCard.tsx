import React, { useState } from 'react';
import { AnalysisResult, JdData } from '../types';
import { checkBackground } from '../services/geminiService';
import { FileText, Download, Globe, ChevronDown, ChevronUp, User, BookOpen, Briefcase, AlertTriangle, CheckCircle, MessageSquare } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { downloadPDF, downloadWord } from '../utils/exportHelpers';

interface Props {
  result: AnalysisResult;
  jd: JdData;
  onClose?: () => void;
}

const AnalysisCard: React.FC<Props> = ({ result, jd, onClose }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [bgInfo, setBgInfo] = useState<{ ranking: string; sources: any[] } | null>(null);
  const [loadingBg, setLoadingBg] = useState(false);

  const handleBgCheck = async () => {
    setLoadingBg(true);
    const data = await checkBackground(result.candidateInfo.school, result.candidateInfo.major);
    setBgInfo(data);
    setLoadingBg(false);
  };

  const chartData = [
    { subject: '技术能力', A: result.skills.technical, fullMark: 100 },
    { subject: '沟通表达', A: result.skills.communication, fullMark: 100 },
    { subject: '工作经验', A: result.skills.experience, fullMark: 100 },
    { subject: '学历匹配', A: result.skills.educationMatch, fullMark: 100 },
    { subject: '发展潜力', A: result.skills.potential, fullMark: 100 },
  ];

  const reportId = `report-${result.id}`;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden mb-6 transition-all duration-300">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white">
        <div className="flex items-center space-x-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold border-4 ${
            result.overallScore >= 80 ? 'border-green-500 text-green-600 bg-green-50' : 
            result.overallScore >= 60 ? 'border-yellow-500 text-yellow-600 bg-yellow-50' : 
            'border-red-500 text-red-600 bg-red-50'
          }`}>
            {result.overallScore}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">{result.candidateInfo.name}</h3>
            <p className="text-sm text-gray-500">{result.candidateInfo.education} · {result.candidateInfo.yearsOfExperience}年经验</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={() => downloadWord(result, jd)}
            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="下载 Word">
            <FileText size={20} />
          </button>
          <button 
            onClick={() => downloadPDF(reportId, `${result.candidateInfo.name}_分析报告`)}
            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="下载 PDF">
            <Download size={20} />
          </button>
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
          >
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div id={reportId} className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8 bg-white">
          {/* Left Column: Details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Basic Info Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg">
              <div className="flex flex-col">
                <span className="text-xs text-gray-400 mb-1">年龄 (推算)</span>
                <span className="font-semibold text-gray-700 flex items-center gap-1">
                  <User size={14} /> {result.candidateInfo.age} 岁
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-400 mb-1">学校</span>
                <span className="font-semibold text-gray-700 flex items-center gap-1">
                  <BookOpen size={14} /> {result.candidateInfo.school}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-400 mb-1">专业</span>
                <span className="font-semibold text-gray-700 flex items-center gap-1">
                  <BookOpen size={14} /> {result.candidateInfo.major}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-400 mb-1">岗位匹配</span>
                <span className="font-semibold text-gray-700 flex items-center gap-1">
                  <Briefcase size={14} /> {jd.title}
                </span>
              </div>
            </div>

            {/* Pros & Cons */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                <h4 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                  <CheckCircle size={18} /> 核心优势
                </h4>
                <ul className="space-y-2">
                  {result.pros.map((pro, idx) => (
                    <li key={idx} className="text-sm text-green-900 flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0"></span>
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                <h4 className="font-bold text-red-800 mb-3 flex items-center gap-2">
                  <AlertTriangle size={18} /> 潜在风险
                </h4>
                <ul className="space-y-2">
                  {result.cons.map((con, idx) => (
                    <li key={idx} className="text-sm text-red-900 flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0"></span>
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Summary */}
            <div>
              <h4 className="font-bold text-gray-800 mb-2">综合评价</h4>
              <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                {result.summary}
              </p>
            </div>

             {/* Interview Questions */}
             {result.interviewQuestions && result.interviewQuestions.length > 0 && (
              <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                <h4 className="font-bold text-blue-800 mb-4 flex items-center gap-2">
                  <MessageSquare size={18} /> 面试提问建议
                </h4>
                <div className="space-y-4">
                  {result.interviewQuestions.map((qa, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-lg shadow-sm border border-blue-100">
                      <p className="text-sm font-bold text-gray-800 mb-2">Q{idx+1}: {qa.question}</p>
                      <div className="text-sm text-gray-500 bg-gray-50 p-2 rounded border border-gray-100">
                        <span className="text-xs font-semibold text-blue-600 block mb-1">参考回答 / 考察点:</span>
                        {qa.answer}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Missing Keywords */}
            {result.missingKeywords.length > 0 && (
              <div>
                <h4 className="font-bold text-gray-800 mb-2">缺失关键词</h4>
                <div className="flex flex-wrap gap-2">
                  {result.missingKeywords.map((kw, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 text-gray-500 text-xs rounded-full">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Chart & Actions */}
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-xl p-4 flex justify-center items-center h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Candidate"
                    dataKey="A"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="#3b82f6"
                    fillOpacity={0.4}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Background Check Section */}
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-gray-800">院校背景调查</h4>
                {!bgInfo && (
                  <button 
                    onClick={handleBgCheck}
                    disabled={loadingBg}
                    className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-1"
                  >
                    <Globe size={12} /> {loadingBg ? '调查中...' : '开始背调'}
                  </button>
                )}
              </div>
              
              {bgInfo && (
                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 text-sm">
                  <div className="prose prose-sm prose-indigo mb-2 text-gray-700 whitespace-pre-line">
                    {bgInfo.ranking}
                  </div>
                  {bgInfo.sources.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-indigo-100">
                      <span className="text-xs text-indigo-400 font-semibold">来源:</span>
                      <ul className="mt-1 space-y-1">
                        {bgInfo.sources.map((src, idx) => (
                          <li key={idx}>
                            <a href={src.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline truncate block">
                              {src.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisCard;