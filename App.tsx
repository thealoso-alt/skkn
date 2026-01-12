import React, { useState } from 'react';
import { ProjectInfo, SectionId, AppState, SectionData } from './types';
import InputForm from './components/InputForm';
import SectionCard from './components/SectionCard';
import { generateSectionContent, analyzeTemplateContent, suggestTopicTitle, generateSectionOutline } from './services/geminiService';
import { Download, Layout, ChevronRight, FileText, CheckCircle2 } from 'lucide-react';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from "docx";
// @ts-ignore
import mammoth from 'mammoth';

const INITIAL_SECTIONS: Record<SectionId, SectionData> = {
  [SectionId.INTRODUCTION]: {
    id: SectionId.INTRODUCTION,
    title: 'Phần A: Mở đầu',
    content: '',
    outline: [
      "1. Lý do chọn đề tài (Cấp thiết, Pháp lý, Thực tiễn)",
      "2. Mục tiêu nghiên cứu",
      "3. Đối tượng và phạm vi nghiên cứu",
      "4. Phương pháp nghiên cứu",
      "5. Tính mới, tính sáng tạo"
    ],
    detailedOutline: '',
    isGenerating: false,
    isGeneratingOutline: false,
    isCompleted: false,
  },
  [SectionId.REALITY]: {
    id: SectionId.REALITY,
    title: 'Phần B (I & II): Cơ sở & Thực trạng',
    content: '',
    outline: [
      "1. Cơ sở lý luận (GDPT 2018, Công nghệ/AI...)",
      "2. Cơ sở thực tiễn (Bối cảnh địa phương)",
      "2.1. Thực trạng chung",
      "2.2. Vấn đề/Khó khăn cụ thể cần giải quyết"
    ],
    detailedOutline: '',
    isGenerating: false,
    isGeneratingOutline: false,
    isCompleted: false,
  },
  [SectionId.SOLUTIONS]: {
    id: SectionId.SOLUTIONS,
    title: 'Phần B (III): Giải pháp thực hiện',
    content: '',
    outline: [
      "I. Các biện pháp cụ thể (4-5 biện pháp)",
      "   (Mỗi biện pháp gồm: Mục đích, Cách làm, Ví dụ)",
      "II. Điểm mới và tính sáng tạo (Viết riêng)",
      "   1. Điểm mới về đối tượng áp dụng",
      "   2. Điểm mới về phương pháp tổ chức",
      "   3. Điểm mới về nội dung/kiến thức",
      "   4. Điểm mới về công cụ/phương tiện"
    ],
    detailedOutline: '',
    isGenerating: false,
    isGeneratingOutline: false,
    isCompleted: false,
  },
  [SectionId.CONCLUSION]: {
    id: SectionId.CONCLUSION,
    title: 'Phần Kết luận & Phụ lục',
    content: '',
    outline: [
      "4. Hiệu quả của sáng kiến (Bảng số liệu so sánh)",
      "5. Khả năng áp dụng và nhân rộng",
      "Phần C: Kết luận & Kiến nghị",
      "Phụ lục (Phiếu khảo sát, Rubric chấm điểm...)"
    ],
    detailedOutline: '',
    isGenerating: false,
    isGeneratingOutline: false,
    isCompleted: false,
  },
  [SectionId.SETUP]: { // Placeholder
     id: SectionId.SETUP,
     title: 'Setup',
     content: '',
     outline: [],
     detailedOutline: '',
     isGenerating: false,
     isGeneratingOutline: false,
     isCompleted: false
  }
};

function App() {
  const [appState, setAppState] = useState<AppState>({
    projectInfo: {
      topic: '',
      subject: '',
      grade: '',
      unit: '',
      context: '',
      templateMode: 'DEFAULT',
      customStyleInstructions: '',
    },
    activeSection: SectionId.INTRODUCTION, // Default to first section
    sections: INITIAL_SECTIONS,
    isAnalyzingTemplate: false,
  });

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handleInfoChange = (field: keyof ProjectInfo, value: string) => {
    setAppState((prev) => ({
      ...prev,
      projectInfo: {
        ...prev.projectInfo,
        [field]: value,
      },
    }));
  };

  const updateSectionContent = (id: SectionId, content: string) => {
     setAppState((prev) => {
       const isCompleted = content.length > 50; 
       return {
          ...prev,
          sections: {
            ...prev.sections,
            [id]: {
              ...prev.sections[id],
              content,
              isCompleted
            }
          }
       }
     });
  };
  
  const updateSectionOutline = (id: SectionId, detailedOutline: string) => {
      setAppState((prev) => ({
          ...prev,
          sections: {
              ...prev.sections,
              [id]: {
                  ...prev.sections[id],
                  detailedOutline
              }
          }
      }));
  };

  const handleFileSelect = (file: File) => {
    setUploadedFile(file);
    alert(`Đã chọn file: ${file.name}. Nhấn nút "Phân tích bản mẫu" để tiếp tục.`);
  };

  const handleAnalyzeTemplate = async () => {
    if (!uploadedFile) {
        alert("Vui lòng tải lên file mẫu trước (.docx hoặc .txt)");
        return;
    }

    setAppState(prev => ({ ...prev, isAnalyzingTemplate: true }));

    try {
        let text = "";
        if (uploadedFile.name.endsWith('.docx')) {
             const arrayBuffer = await uploadedFile.arrayBuffer();
             const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
             text = result.value;
        } else {
             text = await uploadedFile.text();
        }

        if (text.trim().length < 50) {
             throw new Error("Nội dung file quá ngắn.");
        }

        const analysisResult = await analyzeTemplateContent(text);
        
        setAppState(prev => ({
            ...prev,
            projectInfo: {
                ...prev.projectInfo,
                customStyleInstructions: analysisResult,
            },
            isAnalyzingTemplate: false
        }));
    } catch (error) {
        console.error(error);
        alert("Lỗi khi đọc file hoặc phân tích: " + (error as any).message);
        setAppState(prev => ({ ...prev, isAnalyzingTemplate: false }));
    }
  };

  const handleSuggestTopic = async (idea: string) => {
    const { subject, grade } = appState.projectInfo;
    const suggestedTitle = await suggestTopicTitle(idea, subject, grade);
    if (suggestedTitle) {
      handleInfoChange('topic', suggestedTitle);
    } else {
      alert("Không thể gợi ý đề tài lúc này. Vui lòng thử lại.");
    }
  };
  
  const handleGenerateOutline = async (sectionId: SectionId) => {
      setAppState((prev) => ({
          ...prev,
          sections: {
              ...prev.sections,
              [sectionId]: { ...prev.sections[sectionId], isGeneratingOutline: true }
          }
      }));
      
      try {
          const outline = await generateSectionOutline(sectionId, appState.projectInfo);
          setAppState((prev) => ({
            ...prev,
            sections: {
                ...prev.sections,
                [sectionId]: { 
                    ...prev.sections[sectionId], 
                    detailedOutline: outline,
                    isGeneratingOutline: false 
                }
            }
          }));
      } catch (error) {
          alert("Lỗi khi tạo dàn ý.");
          setAppState((prev) => ({
            ...prev,
            sections: {
                ...prev.sections,
                [sectionId]: { ...prev.sections[sectionId], isGeneratingOutline: false }
            }
          }));
      }
  };

  const handleGenerate = async (sectionId: SectionId) => {
    setAppState((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [sectionId]: { ...prev.sections[sectionId], isGenerating: true },
      },
    }));

    try {
      const content = await generateSectionContent(
        sectionId,
        appState.projectInfo,
        appState.sections
      );

      setAppState((prev) => {
        return {
          ...prev,
          sections: {
            ...prev.sections,
            [sectionId]: {
              ...prev.sections[sectionId],
              content,
              isGenerating: false,
              isCompleted: true,
            },
          },
        };
      });

    } catch (error) {
      alert("Đã có lỗi xảy ra khi tạo nội dung.");
      setAppState((prev) => ({
        ...prev,
        sections: {
          ...prev.sections,
          [sectionId]: { ...prev.sections[sectionId], isGenerating: false },
        },
      }));
    }
  };

  const handleExport = async () => {
    const { projectInfo, sections } = appState;
    
    // Formatting Constants
    const FONT_NAME = "Times New Roman";
    const FONT_SIZE = 26; // 13pt
    const SPACING_LINE = 240; 
    const SPACING_AFTER = 60; 

    // Helper: Create Text Paragraph
    const createSingleParagraph = (line: string) => {
         const trimmed = line.trim();
         if (!trimmed) return new Paragraph({}); 

         let headingLevel = undefined;
         let cleanText = line;
         let bold = false;
         let italics = false;

         if (trimmed.startsWith('### ')) { headingLevel = HeadingLevel.HEADING_3; cleanText = trimmed.replace('### ', ''); bold = true; }
         else if (trimmed.startsWith('## ')) { headingLevel = HeadingLevel.HEADING_2; cleanText = trimmed.replace('## ', ''); bold = true; }
         else if (trimmed.startsWith('# ')) { headingLevel = HeadingLevel.HEADING_1; cleanText = trimmed.replace('# ', ''); bold = true; }
         else if (trimmed.startsWith('**') && trimmed.endsWith('**')) { bold = true; cleanText = trimmed.replace(/\*\*/g, ''); }
         else if (trimmed.startsWith('*') && trimmed.endsWith('*')) { italics = true; cleanText = trimmed.replace(/\*/g, ''); }

         return new Paragraph({
            children: [new TextRun({ 
                text: cleanText,
                font: FONT_NAME,
                size: FONT_SIZE,
                bold: bold,
                italics: italics
            })],
            heading: headingLevel,
            spacing: { after: SPACING_AFTER, line: SPACING_LINE },
            alignment: AlignmentType.JUSTIFIED
         });
    };

    // Helper: Process content line by line and detect tables
    const createContentElements = (content: string) => {
        if (!content) return [new Paragraph({ text: "[Chưa có nội dung]", spacing: { after: SPACING_AFTER } })];
        
        const lines = content.split('\n');
        const elements: (Paragraph | Table)[] = [];
        let tableBuffer: string[] = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            const isTableLine = line.startsWith('|') && line.endsWith('|');

            if (isTableLine) {
                tableBuffer.push(line);
            } else {
                // If we were buffering a table, process it now
                if (tableBuffer.length > 0) {
                    elements.push(createTableFromMarkdown(tableBuffer));
                    tableBuffer = [];
                }
                // Process current text line
                if(line) elements.push(createSingleParagraph(lines[i])); // Use original line to keep indentation if any, though trimmed is usually safer for parsing
            }
        }
        // Flush remaining table buffer
        if (tableBuffer.length > 0) {
            elements.push(createTableFromMarkdown(tableBuffer));
        }

        return elements;
    };

    // Helper: Convert Markdown Table lines to Docx Table
    const createTableFromMarkdown = (rows: string[]) => {
        // rows[0] is header
        // rows[1] is separator |---|---| (skip)
        // rows[2...] are data
        
        const cleanRows = rows.filter((r, idx) => idx !== 1 || !r.includes('---')); // Remove separator row usually 2nd

        const tableRows = cleanRows.map((rowText, rowIndex) => {
            // Split by pipe, filter empty start/end
            const cells = rowText.split('|').filter((c, i) => i !== 0 && i !== rowText.split('|').length - 1);
            
            return new TableRow({
                children: cells.map(cellText => {
                    const isHeader = rowIndex === 0;
                    return new TableCell({
                        children: [new Paragraph({
                            children: [new TextRun({
                                text: cellText.trim(),
                                font: FONT_NAME,
                                size: FONT_SIZE,
                                bold: isHeader
                            })],
                            alignment: AlignmentType.CENTER
                        })],
                        width: { size: 100 / cells.length, type: WidthType.PERCENTAGE },
                        shading: isHeader ? { fill: "F3F4F6" } : undefined,
                    });
                })
            });
        });

        return new Table({
            rows: tableRows,
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
                top: { style: BorderStyle.SINGLE, size: 1 },
                bottom: { style: BorderStyle.SINGLE, size: 1 },
                left: { style: BorderStyle.SINGLE, size: 1 },
                right: { style: BorderStyle.SINGLE, size: 1 },
                insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
                insideVertical: { style: BorderStyle.SINGLE, size: 1 },
            }
        });
    };

    const doc = new Document({
      styles: {
        default: {
            document: {
                run: { font: FONT_NAME, size: FONT_SIZE },
                paragraph: { spacing: { line: SPACING_LINE, after: SPACING_AFTER }, alignment: AlignmentType.JUSTIFIED }
            },
            heading1: {
                run: { font: FONT_NAME, size: FONT_SIZE, bold: true, color: "000000" },
                paragraph: { spacing: { before: 240, after: 120 } }
            }
        }
      },
      sections: [{
        properties: {
          page: {
            margin: { top: 1134, bottom: 1134, left: 1701, right: 1134 }, // Approx 2cm, 3cm margins
          }
        },
        children: [
            // Cover Info
            new Paragraph({
                children: [new TextRun({ text: "BÁO CÁO SÁNG KIẾN KINH NGHIỆM", font: FONT_NAME, size: 28, bold: true })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 300 },
            }),
             new Paragraph({
                children: [
                     new TextRun({ text: "Tên đề tài: ", bold: true, font: FONT_NAME, size: FONT_SIZE }),
                     new TextRun({ text: projectInfo.topic.toUpperCase(), bold: true, font: FONT_NAME, size: FONT_SIZE })
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 120 },
            }),
            // ... (Other info skipped for brevity, same as before) ...

             // Intro Content
            new Paragraph({ text: "PHẦN A. MỞ ĐẦU", heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 120 } }),
            ...createContentElements(sections[SectionId.INTRODUCTION].content),

            // Body Content
            new Paragraph({ text: "PHẦN B. NỘI DUNG", heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 120 } }),
             ...createContentElements(sections[SectionId.REALITY].content),
             ...createContentElements(sections[SectionId.SOLUTIONS].content),
             
             // Conclusion
             new Paragraph({ text: "PHẦN C. KẾT LUẬN & PHỤ LỤC", heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 120 } }),
             ...createContentElements(sections[SectionId.CONCLUSION].content),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SKKN-${projectInfo.topic.substring(0, 30).replace(/\s+/g, '-')}.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Logic to determine if a section is ready (previous sections done)
  const isSectionReady = (id: SectionId) => {
    if (id === SectionId.INTRODUCTION) return true;
    if (id === SectionId.REALITY) return appState.sections[SectionId.INTRODUCTION].isCompleted;
    if (id === SectionId.SOLUTIONS) return appState.sections[SectionId.REALITY].isCompleted;
    if (id === SectionId.CONCLUSION) return appState.sections[SectionId.SOLUTIONS].isCompleted;
    return false;
  };

  const sectionOrder = [SectionId.INTRODUCTION, SectionId.REALITY, SectionId.SOLUTIONS, SectionId.CONCLUSION];

  return (
    <div className="h-screen flex flex-col md:flex-row font-sans text-slate-800 bg-[#F3F4F6] overflow-hidden">
      
      {/* LEFT PANEL: Input & Navigation */}
      <aside className="w-full md:w-[400px] flex flex-col bg-white border-r border-gray-200 shadow-xl z-20">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-center gap-2 text-indigo-700 bg-indigo-50/50">
          <Layout size={24} />
          <h1 className="text-lg font-bold tracking-tight">Trợ Lý SKKN</h1>
        </div>

        {/* Scrollable Input Area */}
        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase tracking-wider">1. Thiết lập đề tài</h3>
            <InputForm 
              info={appState.projectInfo}
              isAnalyzing={appState.isAnalyzingTemplate}
              onInfoChange={handleInfoChange}
              onFileSelect={handleFileSelect}
              onAnalyze={handleAnalyzeTemplate}
              onSuggestTopic={handleSuggestTopic}
            />
          </div>

          <div className="border-t border-gray-100 pt-6">
            <div className="flex justify-between items-center mb-3">
               <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">2. Mục lục SKKN</h3>
               <button 
                  onClick={handleExport}
                  className="text-xs flex items-center gap-1 text-gray-500 hover:text-indigo-600 font-medium transition-colors"
               >
                 <Download size={14} /> Xuất Word (.docx)
               </button>
            </div>
            
            <div className="space-y-2">
              {sectionOrder.map((secId) => {
                const sec = appState.sections[secId];
                const isActive = appState.activeSection === secId;
                const isReady = isSectionReady(secId);
                
                return (
                  <div 
                    key={secId}
                    onClick={() => setAppState(prev => ({ ...prev, activeSection: secId }))}
                    className={`
                      relative p-3 rounded-lg border cursor-pointer transition-all duration-200 group
                      ${isActive 
                        ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500 shadow-sm' 
                        : 'bg-white border-gray-200 hover:border-indigo-300 hover:bg-gray-50'}
                      ${!isReady && !isActive ? 'opacity-60 grayscale' : ''}
                    `}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                         <div className={`
                            w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                            ${sec.isCompleted ? 'bg-green-100 text-green-600' : isActive ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}
                         `}>
                            {sec.isCompleted ? <CheckCircle2 size={14} /> : secId.charAt(0)}
                         </div>
                         <div className="flex-1">
                            <p className={`text-sm font-semibold ${isActive ? 'text-indigo-900' : 'text-gray-700'}`}>
                              {sec.title.split(':')[0]}
                            </p>
                            <p className="text-xs text-gray-500 truncate max-w-[200px]">
                              {sec.isCompleted ? 'Đã hoàn thành' : (isReady ? 'Sẵn sàng viết' : 'Chưa mở')}
                            </p>
                         </div>
                      </div>
                      {isActive && <ChevronRight size={16} className="text-indigo-500" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT PANEL: Editor */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex-1 p-4 md:p-8 overflow-hidden">
          <div className="max-w-5xl mx-auto h-full">
            <SectionCard 
              section={appState.sections[appState.activeSection]}
              canGenerate={isSectionReady(appState.activeSection)}
              onGenerate={() => handleGenerate(appState.activeSection)}
              onGenerateOutline={() => handleGenerateOutline(appState.activeSection)}
              onUpdateContent={(c) => updateSectionContent(appState.activeSection, c)}
              onUpdateOutline={(o) => updateSectionOutline(appState.activeSection, o)}
            />
          </div>
        </div>
      </main>

    </div>
  );
}

export default App;