import React, { useRef, useEffect, useState } from 'react';
import { SectionData } from '../types';
import { Edit3, RefreshCw, Sparkles, CheckCircle, FileText, List, ArrowRight, Loader2, PenTool, Eye } from 'lucide-react';
// @ts-ignore
import ReactMarkdown from 'react-markdown';
// @ts-ignore
import remarkGfm from 'remark-gfm';

interface SectionCardProps {
  section: SectionData;
  canGenerate: boolean;
  onGenerate: () => void;
  onGenerateOutline: () => void;
  onUpdateContent: (content: string) => void;
  onUpdateOutline: (outline: string) => void;
}

const SectionCard: React.FC<SectionCardProps> = ({
  section,
  canGenerate,
  onGenerate,
  onGenerateOutline,
  onUpdateContent,
  onUpdateOutline,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const outlineRef = useRef<HTMLTextAreaElement>(null);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('preview');

  // Auto-resize textarea for content
  useEffect(() => {
    if (textareaRef.current && viewMode === 'edit') {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [section.content, viewMode]);

  // Auto-resize textarea for outline
  useEffect(() => {
    if (outlineRef.current) {
      outlineRef.current.style.height = 'auto';
      outlineRef.current.style.height = outlineRef.current.scrollHeight + 'px';
    }
  }, [section.detailedOutline]);
  
  // Switch to preview automatically when content generation finishes
  useEffect(() => {
    if (section.isCompleted && !section.isGenerating) {
        setViewMode('preview');
    }
  }, [section.isCompleted, section.isGenerating]);

  const hasContent = section.content && section.content.length > 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col overflow-hidden animate-fade-in">
      
      {/* 1. Header */}
      <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                {section.isCompleted ? <CheckCircle className="text-green-500" /> : <FileText className="text-indigo-600" />}
                {section.title}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                 {hasContent 
                    ? 'Xem trước dạng văn bản hoặc chỉnh sửa mã nguồn.' 
                    : 'Lập dàn ý trước khi viết chi tiết để có kết quả tốt nhất.'}
              </p>
            </div>
            
            {hasContent && (
                <div className="flex bg-gray-200 p-1 rounded-lg">
                    <button
                        onClick={() => setViewMode('preview')}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${viewMode === 'preview' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Eye size={14} /> Xem trước
                    </button>
                    <button
                        onClick={() => setViewMode('edit')}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${viewMode === 'edit' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Edit3 size={14} /> Chỉnh sửa
                    </button>
                </div>
            )}
          </div>
          
          {!canGenerate && !section.isCompleted && (
             <div className="mt-3 p-3 bg-red-50 text-red-600 text-xs font-medium rounded-lg border border-red-100 inline-block">
               ⚠️ Vui lòng hoàn thành các phần trước để đảm bảo tính liên kết (Logic kế thừa).
             </div>
          )}
      </div>

      {/* 2. Body Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-white relative">
        
        {/* CASE A: NOT STARTED */}
        {!hasContent && !section.detailedOutline && !section.isGenerating && (
           <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-2">
                  <List size={32} className="text-indigo-500" />
              </div>
              <div>
                  <h3 className="text-lg font-bold text-gray-800">Chưa có nội dung</h3>
                  <p className="text-gray-500 text-sm max-w-md mx-auto mt-2">
                     Hãy bắt đầu bằng việc tạo một dàn ý chi tiết. AI sẽ gợi ý các ý chính dựa trên đề tài của bạn.
                  </p>
              </div>
              
              <button
                onClick={onGenerateOutline}
                disabled={!canGenerate || section.isGeneratingOutline}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-sm transition-all text-sm
                  ${!canGenerate 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : section.isGeneratingOutline
                      ? 'bg-indigo-100 text-indigo-700 cursor-wait'
                      : 'bg-white border-2 border-indigo-600 text-indigo-700 hover:bg-indigo-50'}
                `}
              >
                {section.isGeneratingOutline ? (
                  <><Loader2 className="animate-spin" size={18} /> Đang suy nghĩ dàn ý...</>
                ) : (
                  <><Sparkles size={18} /> Gợi ý dàn ý tự động</>
                )}
              </button>
           </div>
        )}

        {/* CASE B: PREVIEW OUTLINE */}
        {!hasContent && section.detailedOutline && (
           <div className="max-w-3xl mx-auto">
              <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-6 mb-6">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-blue-800 flex items-center gap-2">
                        <PenTool size={16} /> Dàn ý chi tiết (Dự kiến)
                     </h3>
                     <button onClick={onGenerateOutline} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                        <RefreshCw size={12}/> Tạo lại
                     </button>
                  </div>
                  <p className="text-xs text-blue-600 mb-4">
                     Hãy chỉnh sửa dàn ý này theo ý bạn. AI sẽ viết nội dung dựa trên chính xác những gì bạn chốt ở đây.
                  </p>
                  <textarea
                    ref={outlineRef}
                    value={section.detailedOutline}
                    onChange={(e) => onUpdateOutline(e.target.value)}
                    className="w-full bg-white p-4 rounded-lg border border-blue-200 text-sm text-gray-800 leading-relaxed outline-none focus:ring-2 focus:ring-blue-400 resize-none min-h-[200px]"
                    placeholder="Nhập dàn ý chi tiết tại đây..."
                  />
              </div>

              <div className="flex justify-center">
                  <button
                    onClick={onGenerate}
                    disabled={section.isGenerating}
                    className={`
                      flex items-center gap-2 px-8 py-3 rounded-xl font-bold shadow-lg transition-all text-white
                      ${section.isGenerating
                          ? 'bg-indigo-400 cursor-wait'
                          : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 hover:scale-105'}
                    `}
                  >
                    {section.isGenerating ? (
                      <><RefreshCw className="animate-spin" size={20} /> Đang viết nội dung chi tiết...</>
                    ) : (
                      <><Sparkles size={20} /> Duyệt dàn ý & Viết nội dung ngay <ArrowRight size={20} /></>
                    )}
                  </button>
              </div>
           </div>
        )}

        {/* CASE C: CONTENT VIEW (PREVIEW OR EDIT) */}
        {(hasContent || (section.isGenerating && !section.detailedOutline)) && (
          <div className="relative max-w-none animate-fade-in">
             {section.isGenerating && (
                <div className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center backdrop-blur-sm h-96">
                   <div className="flex flex-col items-center">
                      <Loader2 className="animate-spin text-indigo-600 mb-2" size={40} />
                      <p className="text-indigo-800 font-medium animate-pulse">Đang viết từng câu chữ tâm huyết...</p>
                   </div>
                </div>
             )}
             
             {viewMode === 'edit' ? (
                <>
                   <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-500 flex justify-between items-center">
                      <span>Bạn đang chỉnh sửa mã nguồn (Markdown). Chuyển sang chế độ "Xem trước" để thấy bảng biểu đẹp hơn.</span>
                      <button 
                        onClick={() => {
                           if(window.confirm('Bạn có chắc muốn xóa nội dung để quay lại bước lập dàn ý?')) {
                              onUpdateContent('');
                           }
                        }}
                        className="text-gray-400 hover:text-red-500 underline"
                      >
                        Làm lại từ đầu
                      </button>
                   </div>
                   <textarea
                      ref={textareaRef}
                      value={section.content}
                      onChange={(e) => onUpdateContent(e.target.value)}
                      disabled={section.isGenerating}
                      className="w-full min-h-[600px] text-gray-800 leading-8 text-base outline-none resize-none font-mono text-sm bg-gray-50 p-4 rounded-lg border-none focus:ring-1 focus:ring-indigo-200"
                      placeholder="Nội dung chi tiết..."
                      spellCheck={false}
                   />
                </>
             ) : (
                <div className="markdown-body prose prose-indigo max-w-none text-gray-800 leading-8">
                   <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {section.content}
                   </ReactMarkdown>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SectionCard;