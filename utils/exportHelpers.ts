import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { AnalysisResult, JdData } from '../types';

export const downloadPDF = async (elementId: string, fileName: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const canvas = await html2canvas(element, {
      scale: 2, // Higher resolution
      useCORS: true,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${fileName}.pdf`);
  } catch (error) {
    console.error("PDF generation failed:", error);
    alert("导出PDF失败，请重试。");
  }
};

export const generateWordContent = (result: AnalysisResult, jd: JdData): string => {
  // Since we cannot easily use 'docx' library in this environment without proper packaging/bundling configuration,
  // We will generate a rich HTML string that can be saved as a .doc file (MIME type trick).
  // This works natively in most browsers and opens in Word.
  
  return `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>${result.candidateInfo.name} - 简历分析报告</title>
      <style>
        body { font-family: 'SimSun', '宋体', serif; }
        h1 { font-size: 24pt; color: #2563eb; text-align: center; }
        h2 { font-size: 16pt; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 5px; margin-top: 20px; }
        p { font-size: 12pt; line-height: 1.5; }
        ul { margin-bottom: 10px; }
        li { font-size: 12pt; margin-bottom: 5px; }
        .score { font-size: 36pt; color: #dc2626; font-weight: bold; text-align: center; display: block; margin: 20px 0; }
        .info-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .info-table td { border: 1px solid #cbd5e1; padding: 8px; }
        .info-table td.label { background-color: #f1f5f9; font-weight: bold; width: 30%; }
        .qa-box { border: 1px solid #e2e8f0; padding: 10px; margin-bottom: 10px; background-color: #f8fafc; }
        .question { font-weight: bold; color: #1e293b; margin-bottom: 5px; }
        .answer { color: #475569; font-style: italic; }
      </style>
    </head>
    <body>
      <h1>简历分析报告</h1>
      <p style="text-align: center; color: #64748b;">职位: ${jd.title}</p>
      
      <div class="score">综合得分: ${result.overallScore}</div>

      <h2>候选人信息</h2>
      <table class="info-table">
        <tr><td class="label">姓名</td><td>${result.candidateInfo.name}</td></tr>
        <tr><td class="label">年龄 (推算)</td><td>${result.candidateInfo.age} 岁</td></tr>
        <tr><td class="label">学历</td><td>${result.candidateInfo.education}</td></tr>
        <tr><td class="label">学校</td><td>${result.candidateInfo.school}</td></tr>
        <tr><td class="label">专业</td><td>${result.candidateInfo.major}</td></tr>
        <tr><td class="label">工作年限</td><td>${result.candidateInfo.yearsOfExperience} 年</td></tr>
      </table>

      <h2>专业总结</h2>
      <p>${result.summary}</p>

      <h2>优势分析</h2>
      <ul>
        ${result.pros.map(p => `<li>${p}</li>`).join('')}
      </ul>

      <h2>劣势与风险</h2>
      <ul>
        ${result.cons.map(c => `<li>${c}</li>`).join('')}
      </ul>
      
      <h2>面试提问建议</h2>
      ${result.interviewQuestions && result.interviewQuestions.length > 0 ? 
        result.interviewQuestions.map((qa, index) => `
          <div class="qa-box">
            <div class="question">Q${index + 1}: ${qa.question}</div>
            <div class="answer">参考回答/考察点: ${qa.answer}</div>
          </div>
        `).join('') 
        : '<p>暂无建议</p>'
      }

      <h2>缺失关键词</h2>
      <p>${result.missingKeywords.join(', ') || '无明显缺失'}</p>

      ${result.backgroundCheck ? `
        <h2>背景调查参考</h2>
        <p>${result.backgroundCheck.schoolRanking}</p>
      ` : ''}
    </body>
    </html>
  `;
};

export const downloadWord = (result: AnalysisResult, jd: JdData) => {
  const content = generateWordContent(result, jd);
  const blob = new Blob(['\ufeff', content], {
    type: 'application/msword'
  });
  
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${result.candidateInfo.name}_简历分析报告.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};