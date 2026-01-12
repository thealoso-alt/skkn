import React, { useRef, useState } from 'react';
import { ProjectInfo } from '../types';
import { BookOpen, GraduationCap, School, FileText, Building2, Upload, FileType, Check, Loader2, Sparkles, Lightbulb } from 'lucide-react';

interface InputFormProps {
  info: ProjectInfo;
  isAnalyzing: boolean;
  onInfoChange: (field: keyof ProjectInfo, value: string) => void;
  onFileSelect: (file: File) => void;
  onAnalyze: () => void;
  onSuggestTopic: (idea: string) => void;
}

const InputForm: React.FC<InputFormProps> = ({ info, isAnalyzing, onInfoChange, onFileSelect, onAnalyze, onSuggestTopic }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ideaInput, setIdeaInput] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleSuggestClick = async () => {
    if (!ideaInput.trim()) return;
    setIsSuggesting(true);
    await onSuggestTopic(ideaInput);
    setIsSuggesting(false);
  };

  return (
    <div className="space-y-5">
      
      {/* 0. AI Topic Suggester (NEW) */}
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-xl border border-indigo-200 shadow-sm relative overflow-hidden">
         <div className="absolute top-0 right-0 p-2 opacity-10">
            <Sparkles size={64} className="text-indigo-600" />
         </div>
         
         <label className="block text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Lightbulb size={14} className="fill-indigo-400 text-indigo-600" /> Chọn đề tài cùng AI
         </label>
         
         <p className="text-xs text-indigo-800 mb-3 leading-relaxed">
            Bạn có ý tưởng nhưng chưa có tên đề tài hay? Nhập ý định của bạn vào dưới đây, AI sẽ đặt tên chuẩn SKKN giúp bạn.
         </p>

         <div className="flex flex-col gap-2">
            <input
               type="text"
               value={ideaInput}
               onChange={(e) => setIdeaInput(e.target.value)}
               placeholder="VD: Dạy học sinh lớp 3 nhân chia bằng trò chơi..."
               className="w-full px-3 py-2 text-sm rounded-lg border border-indigo-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white shadow-sm placeholder-indigo-300 text-indigo-900"
            />
            <button 
               onClick={handleSuggestClick}
               disabled={isSuggesting || !ideaInput}
               className="self-end px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg flex items-center gap-2 shadow-sm disabled:opacity-50 transition-all"
            >
               {isSuggesting ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
               Gợi ý & Điền tên
            </button>
         </div>
      </div>

      <div className="border-t border-gray-100 my-4"></div>

      {/* Template Selection */}
      <div className="bg-white border border-gray-200 rounded-lg p-3">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
             <FileType size={14} /> Chọn mẫu viết
          </label>
          <div className="flex gap-2 mb-3">
             <button 
               onClick={() => onInfoChange('templateMode', 'DEFAULT')}
               className={`flex-1 py-2 text-xs font-medium rounded border ${info.templateMode === 'DEFAULT' ? 'bg-indigo-100 text-indigo-700 border-indigo-300' : 'bg-gray-50 text-gray-600 border-gray-200'}`}
             >
                Mẫu mặc định
             </button>
             <button 
               onClick={() => onInfoChange('templateMode', 'CUSTOM')}
               className={`flex-1 py-2 text-xs font-medium rounded border ${info.templateMode === 'CUSTOM' ? 'bg-indigo-100 text-indigo-700 border-indigo-300' : 'bg-gray-50 text-gray-600 border-gray-200'}`}
             >
                Tải mẫu riêng
             </button>
          </div>

          {info.templateMode === 'CUSTOM' && (
             <div className="animate-fade-in space-y-2">
                <input 
                   type="file" 
                   accept=".docx,.txt"
                   ref={fileInputRef}
                   onChange={handleFileChange}
                   className="hidden" 
                />
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:bg-gray-50 transition-colors"
                >
                   <Upload size={20} className="mx-auto text-gray-400 mb-1" />
                   <p className="text-xs text-gray-500">Nhấn để tải lên file .docx hoặc .txt</p>
                </div>

                <button
                   onClick={onAnalyze}
                   disabled={isAnalyzing}
                   className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded flex items-center justify-center gap-2 disabled:opacity-50"
                >
                   {isAnalyzing ? <Loader2 className="animate-spin" size={14}/> : <FileText size={14}/>}
                   Phân tích bản mẫu
                </button>

                {info.customStyleInstructions && (
                    <div className="flex items-start gap-2 bg-green-50 text-green-700 p-2 rounded text-xs border border-green-200">
                        <Check size={14} className="mt-0.5" />
                        <span>Đã phân tích xong mẫu! AI sẽ viết theo phong cách này.</span>
                    </div>
                )}
             </div>
          )}
      </div>

      {/* Topic Input */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
          <BookOpen size={14} /> Tên đề tài
        </label>
        <textarea
          value={info.topic}
          onChange={(e) => onInfoChange('topic', e.target.value)}
          placeholder="Ví dụ: Một số biện pháp..."
          className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none h-20 font-medium text-gray-800"
        />
      </div>

      {/* Subject Input */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
          <School size={14} /> Môn học / Lĩnh vực
        </label>
        <input
          type="text"
          value={info.subject}
          onChange={(e) => onInfoChange('subject', e.target.value)}
          placeholder="Ví dụ: Toán, CN..."
          className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      {/* Grade Input */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
          <GraduationCap size={14} /> Khối lớp / Đối tượng
        </label>
        <input
          type="text"
          value={info.grade}
          onChange={(e) => onInfoChange('grade', e.target.value)}
          placeholder="Ví dụ: Lớp 5A..."
          className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      {/* Unit Input */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
          <Building2 size={14} /> Đơn vị (Trường/Phòng)
        </label>
        <input
          type="text"
          value={info.unit}
          onChange={(e) => onInfoChange('unit', e.target.value)}
          placeholder="Ví dụ: Trường THCS Nguyễn Du..."
          className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      {/* Context Input */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
          <FileText size={14} /> Bối cảnh / Khó khăn
        </label>
        <textarea
          value={info.context}
          onChange={(e) => onInfoChange('context', e.target.value)}
          placeholder="Mô tả khó khăn thực tế, đặc điểm trường lớp..."
          className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none h-24"
        />
      </div>
    </div>
  );
};

export default InputForm;