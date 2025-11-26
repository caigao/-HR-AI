import React, { useState } from 'react';
import { AnalysisMode, ResumeData, JdData, AnalysisResult } from './types';
import { analyzeResume } from './services/geminiService';
import AnalysisCard from './components/AnalysisCard';
import MultiComparison from './components/MultiComparison';
import { extractTextFromFile } from './utils/fileHelpers';
import { Layout, FileText, Users, Upload, Sparkles, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AnalysisMode>(AnalysisMode.SINGLE);
  const [jdText, setJdText] = useState('');
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files: File[] = Array.from(e.target.files);
      const newResumes: ResumeData[] = [];
      let hasError = false;

      for (const file of files) {
        try {
          const text = await extractTextFromFile(file);
          if (text.trim().length === 0) {
             console.warn(`File ${file.name} yielded empty text.`);
          }
          newResumes.push({
            id: Math.random().toString(36).substr(2, 9),
            fileName: file.name,
            content: text
          });
        } catch (err) {
          console.error(err);
          hasError = true;
          setError(`解析文件 ${file.name} 失败，请检查文件格式。`);
        }
      }

      if (newResumes.length > 0) {
        setResumes(prev => [...prev, ...newResumes]);
        // If we had a partial success, clear general error unless it was a specific one
        if (!hasError) setError(null);
      }
    }
    // Reset input value to allow re-uploading the same file if needed
    e.target.value = ''; 
  };

  const handleAnalysis = async () => {
    if (!jdText.trim()) {
      setError("请先输入职位描述 (JD)");
      return;
    }
    if (resumes.length === 0) {
      setError("请至少上传一份简历");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResults([]); // Clear previous

    try {
      const jdData: JdData = { title: "目标岗位", content: jdText };
      const promises = resumes.map(r => analyzeResume(r, jdData));
      const analysisResults = await Promise.all(promises);
      setResults(analysisResults);
    } catch (err) {
      setError("分析过程中发生错误，请检查网络或API Key配置。");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const removeResume = (id: string) => {
    setResumes(prev => prev.filter(r => r.id !== id));
    setResults(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-800">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0 flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="text-blue-400" />
            智聘 HR AI
          </h1>
          <p className="text-xs text-slate-400 mt-2">智能简历分析系统 v1.0</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setMode(AnalysisMode.SINGLE)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${mode === AnalysisMode.SINGLE ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Layout size={20} />
            <span>单份分析</span>
          </button>
          <button 
            onClick={() => setMode(AnalysisMode.MULTI)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${mode === AnalysisMode.MULTI ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Users size={20} />
            <span>多份对比</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="text-xs text-slate-500 text-center">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-8">
        
        {/* Header */}
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {mode === AnalysisMode.SINGLE ? '简历深度解析' : '候选人横向对比'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              {mode === AnalysisMode.SINGLE ? '上传简历与JD，获取详细的匹配报告与背景调查。' : '批量上传简历，快速筛选最佳匹配候选人。'}
            </p>
          </div>
        </header>

        {/* Input Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* JD Input */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
              <FileText size={16} /> 职位描述 (JD)
            </label>
            <textarea
              className="w-full h-40 p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none text-sm text-slate-600 placeholder-slate-400"
              placeholder="请粘贴职位描述内容..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
            />
          </div>

          {/* File Upload */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
              <Upload size={16} /> 上传简历
            </label>
            
            <div className="flex-1 border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center p-6 hover:bg-slate-50 transition-colors relative">
              <input 
                type="file" 
                multiple 
                onChange={handleFileUpload}
                accept=".pdf,.docx,.txt,.md,.json" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="bg-blue-50 p-3 rounded-full text-blue-500 mb-3">
                <Upload size={24} />
              </div>
              <p className="text-sm font-medium text-slate-600">点击上传或拖拽文件</p>
              <p className="text-xs text-slate-400 mt-1">支持 PDF, Word (.docx), TXT</p>
            </div>

            {/* Resume List */}
            {resumes.length > 0 && (
              <div className="mt-4 max-h-32 overflow-y-auto space-y-2">
                {resumes.map(r => (
                  <div key={r.id} className="flex justify-between items-center bg-slate-50 p-2 rounded text-xs">
                    <span className="truncate max-w-[150px] text-slate-700">{r.fileName}</span>
                    <button onClick={() => removeResume(r.id)} className="text-red-400 hover:text-red-600">×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between mb-8">
           {error && (
            <div className="flex items-center text-red-600 bg-red-50 px-4 py-2 rounded-lg text-sm">
              <AlertCircle size={16} className="mr-2" />
              {error}
            </div>
          )}
          <div className="flex-1"></div>
          <button
            onClick={handleAnalysis}
            disabled={isAnalyzing}
            className={`px-8 py-3 rounded-lg text-white font-medium shadow-lg transition-all transform active:scale-95 flex items-center gap-2 ${
              isAnalyzing ? 'bg-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
            }`}
          >
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                智能分析中...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                开始分析
              </>
            )}
          </button>
        </div>

        {/* Results Section */}
        {results.length > 0 && (
          <div className="animate-slide-up">
            {mode === AnalysisMode.SINGLE ? (
              <div className="space-y-6">
                {results.map(result => (
                  <AnalysisCard 
                    key={result.id} 
                    result={result} 
                    jd={{ title: 'JD Analysis', content: jdText }} 
                  />
                ))}
              </div>
            ) : (
              <MultiComparison results={results} />
            )}
          </div>
        )}
        
        {results.length === 0 && !isAnalyzing && (
          <div className="text-center py-20 text-slate-400">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <Sparkles size={32} />
            </div>
            <p>请上传简历 (支持PDF/Word) 并输入JD以开始AI智能分析</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;