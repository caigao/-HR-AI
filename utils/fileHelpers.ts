// Helper to safely get the PDFJS instance and configure the worker lazily
const getPdfJs = () => {
  // Access the global variable set by the script tag in index.html
  const lib = (window as any).pdfjsLib;
  
  if (!lib) {
    throw new Error("PDF解析库加载失败，请刷新页面重试");
  }

  // Set worker source only if it hasn't been set yet
  if (lib.GlobalWorkerOptions && !lib.GlobalWorkerOptions.workerSrc) {
    try {
      lib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    } catch (e) {
      console.warn("Failed to set PDF worker source", e);
    }
  }
  
  return lib;
};

export const extractTextFromFile = async (file: File): Promise<string> => {
  const fileName = file.name.toLowerCase();
  
  try {
    if (fileName.endsWith('.pdf')) {
      return await extractTextFromPdf(file);
    } else if (fileName.endsWith('.docx')) {
      return await extractTextFromDocx(file);
    } else {
      // Default to text for .txt, .md, .json, etc.
      return await file.text();
    }
  } catch (error: any) {
    console.error(`Error parsing file ${fileName}:`, error);
    let msg = `无法解析文件 ${file.name}。`;
    
    if (error.message && (error.message.includes('fake worker') || error.name === 'NetworkError')) {
      msg += " PDF解析组件加载失败，请检查网络或刷新页面。";
    } else if (fileName.endsWith('.docx')) {
      msg += " Word文档解析失败，请确保文档未损坏。";
    } else {
      msg += ` ${error.message}`;
    }
    
    throw new Error(msg);
  }
};

const extractTextFromPdf = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  
  // Initialize PDFJS strictly within the function to avoid top-level crashes
  const pdfjs = getPdfJs();

  // Load the document using the resolved pdfjs object
  try {
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    
    // Iterate through all pages
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      // Concatenate text items
      // @ts-ignore
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n\n';
    }
    
    return fullText;
  } catch (e) {
    console.error("PDF.js internal error:", e);
    throw e;
  }
};

const extractTextFromDocx = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  // mammoth is loaded via <script> tag in index.html, so it's on window
  const mammoth = (window as any).mammoth;
  
  if (!mammoth) {
    throw new Error("Word 解析库 (mammoth) 加载失败");
  }

  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
};