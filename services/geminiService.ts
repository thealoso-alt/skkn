import { ProjectInfo, SectionId, SectionData } from '../types';

/**
 * A helper function to call our Vercel Serverless Function.
 * This abstracts away the fetch logic from the individual service functions.
 * @param prompt The prompt to send to the Gemini API via our backend.
 * @returns The text response from the API.
 */
async function callApi(prompt: string): Promise<string> {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: "Không thể phân tích lỗi từ server." }));
    // Propagate a meaningful error to the caller
    throw new Error(errorData.error || `Lỗi API: ${response.statusText}`);
  }

  const data = await response.json();
  return data.text || "";
}

/**
 * Generates a detailed bullet-point outline for a specific section.
 */
export const generateSectionOutline = async (
  targetSection: SectionId,
  projectInfo: ProjectInfo
): Promise<string> => {
  // The prompt generation logic remains unchanged on the frontend.
  let specificRequirements = "";
  if (targetSection === SectionId.SOLUTIONS) {
      specificRequirements = `
      - CẤU TRÚC BẮT BUỘC:
        I. Các biện pháp cụ thể (Liệt kê 4-5 biện pháp).
        II. Tính mới và tính sáng tạo (Mục riêng cuối cùng).
           + Về đối tượng áp dụng.
           + Về phương pháp tổ chức.
           + Về nội dung kiến thức.
           + Về công cụ, phương tiện.
      `;
  }

  const prompt = `
Bạn là trợ lý chuyên môn cho giáo viên.
Dựa trên thông tin đề tài SKKN sau:
- Tên đề tài: "${projectInfo.topic}"
- Lĩnh vực: ${projectInfo.subject}
- Khối lớp: ${projectInfo.grade}
- Bối cảnh/Khó khăn: ${projectInfo.context}

NHIỆM VỤ:
Hãy lập một DÀN Ý CHI TIẾT (các gạch đầu dòng) cho phần: ${targetSection}.
Mục tiêu: Để giáo viên xem trước cấu trúc nội dung sẽ viết.

YÊU CẦU:
- Chỉ liệt kê các ý chính, luận điểm, tiêu đề mục nhỏ.
- KHÔNG viết nội dung chi tiết vào lúc này.
- Với phần "Biện pháp", hãy gợi ý 4-5 tên biện pháp cụ thể, sáng tạo, sát thực tế.
- Sử dụng dấu gạch ngang (-) cho các ý nhỏ. KHÔNG dùng dấu *.
- Văn phong ngắn gọn, súc tích.
${specificRequirements}
`;

  try {
    // The direct SDK call is replaced with a fetch call to our secure backend API.
    return await callApi(prompt);
  } catch (error) {
    console.error("Outline Generation Error:", error);
    return ""; // Maintain original error handling behavior (return empty string on failure).
  }
};

/**
 * Generates a professional SKKN title based on a rough user idea.
 */
export const suggestTopicTitle = async (idea: string, subject: string, grade: string): Promise<string> => {
  // The prompt generation logic remains unchanged.
  const prompt = `
Bạn là chuyên gia tư vấn giáo dục. Giáo viên đang có ý tưởng viết Sáng kiến kinh nghiệm (SKKN) như sau:
"${idea}"

Thông tin bổ sung:
- Môn/Lĩnh vực: ${subject || "Chưa xác định"}
- Khối lớp: ${grade || "Chưa xác định"}

NHIỆM VỤ:
Hãy đặt lại tên đề tài này thành một tên SKKN chuẩn mực, khoa học, hay và ấn tượng.
Tên đề tài thường bắt đầu bằng các từ khóa: "Một số biện pháp...", "Giải pháp...", "Nâng cao chất lượng...", "Ứng dụng...".

YÊU CẦU:
- Chỉ trả về duy nhất 01 tên đề tài tốt nhất.
- Không thêm dấu ngoặc kép hay lời dẫn.
`;

  try {
    // Replace direct SDK call with a fetch call to our backend.
    return await callApi(prompt);
  } catch (error) {
    console.error("Topic Suggestion Error:", error);
    return ""; // Maintain original error handling behavior.
  }
};

/**
 * Analyzes the content of an uploaded template file to extract style and structure guidelines.
 */
export const analyzeTemplateContent = async (templateText: string): Promise<string> => {
  // The prompt generation logic remains unchanged.
  const prompt = `
Bạn là chuyên gia phân tích văn bản. Dưới đây là nội dung của một bài Sáng kiến kinh nghiệm (SKKN) mẫu.
Hãy phân tích văn bản này để rút ra "Phong cách viết" và "Cấu trúc đặc thù" mà tác giả đã sử dụng.

YÊU CẦU TRẢ VỀ:
Hãy tóm tắt thành một đoạn chỉ dẫn ngắn gọn (khoảng 200 từ) để hướng dẫn AI khác viết bài mới theo phong cách tương tự. 
Tập trung vào:
1. Giọng văn (Trang trọng, hàn lâm, hay thực tế, gần gũi?).
2. Cách trình bày các mục (Có hay dùng gạch đầu dòng không? Độ dài các đoạn văn?).
3. Các từ khóa chuyên môn thường dùng.

NỘI DUNG MẪU:
${templateText.substring(0, 10000)} ... (cắt bớt nếu quá dài)
`;

  try {
    // Replace direct SDK call with a fetch call to our backend.
    const result = await callApi(prompt);
    return result || "Không phân tích được mẫu.";
  } catch (error) {
    console.error("Template Analysis Error:", error);
    return ""; // Maintain original error handling behavior.
  }
};

/**
 * Generates content for a specific section of the SKKN.
 */
export const generateSectionContent = async (
  targetSection: SectionId,
  projectInfo: ProjectInfo,
  allSections: Record<SectionId, SectionData>
): Promise<string> => {
  
  // All prompt generation logic is preserved to ensure AI output quality remains high.
  // 1. Build the Context String from Project Info
  const projectContextStr = `
THÔNG TIN ĐỀ TÀI (PROJECT CONTEXT):
- Tên đề tài: ${projectInfo.topic}
- Môn học/Lĩnh vực: ${projectInfo.subject}
- Khối lớp: ${projectInfo.grade}
- Đơn vị công tác (Trường/Nơi áp dụng): ${projectInfo.unit}
- Bối cảnh/Thực tế cụ thể: ${projectInfo.context}
`;

  // 2. Custom Style Instructions (from Template Analysis)
  let styleContext = "";
  if (projectInfo.templateMode === 'CUSTOM' && projectInfo.customStyleInstructions) {
    styleContext = `
CHỈ DẪN VỀ PHONG CÁCH VIẾT (DỰA TRÊN MẪU NGƯỜI DÙNG CUNG CẤP):
${projectInfo.customStyleInstructions}
LƯU Ý QUAN TRỌNG: Hãy tuân thủ nghiêm ngặt phong cách và giọng văn trên để bài viết giống với mẫu nhất có thể.
`;
  } else {
    styleContext = `
PHONG CÁCH VIẾT MẶC ĐỊNH:
- Văn phong: Trang trọng, sư phạm, khoa học, khách quan.
- Trình bày: Rõ ràng, mạch lạc, sử dụng các luận điểm, luận cứ xác đáng.
`;
  }

  // 3. Anti-Robotic Instructions
  const antiRoboticInstruction = `
CHẾ ĐỘ "ANTI-ROBOTIC" - VIẾT NHƯ NGƯỜI THẬT (BẮT BUỘC TUÂN THỦ):

1. QUY ĐỊNH VỀ KÝ HIỆU TRÌNH BÀY (RẤT QUAN TRỌNG):
   - TUYỆT ĐỐI KHÔNG DÙNG ký hiệu * hoặc ** để ngăn ý hay làm gạch đầu dòng.
   - Để liệt kê, hãy dùng dấu gạch ngang (-) hoặc số thứ tự (1., 2. hoặc a., b.).
   - Để nhấn mạnh, hãy dùng chữ in hoa (VÍ DỤ) hoặc viết câu khẳng định mạnh, không lạm dụng ký hiệu markdown.

2. TÂM THẾ NGƯỜI VIẾT: 
   - HÃY VIẾT VỚI TÂM THẾ CỦA MỘT GIÁO VIÊN ĐANG TRĂN TRỞ. Tuyệt đối không dùng văn phong liệt kê máy móc.
   - Phải lồng ghép bối cảnh cụ thể của ${projectInfo.unit} và đặc điểm học sinh lớp ${projectInfo.grade} vào bài.

3. KỸ THUẬT VIẾT (TRÁNH SÁO RỖNG):
   - HẠN CHẾ TỐI ĐA các từ ngữ sáo rỗng: "Nhằm mục đích", "Bao gồm các bước sau", "Thứ nhất là, thứ hai là".
   - Thay vào đó hãy dùng các từ chuyển ý tự nhiên: "Xuất phát từ thực tế...", "Giải pháp này cụ thể là...", "Điểm đặc biệt ở đây là...".
   - TRÁNH viết danh sách gạch đầu dòng quá dài mà không có lời dẫn dắt cảm xúc.
   - PHẢI có sự so sánh đối chiếu liên tục: "Nếu như trước đây giáo viên phải... thì nay chỉ cần...".
`;

  // 4. Detailed Outline Instruction (NEW)
  const userOutline = allSections[targetSection].detailedOutline;
  let outlineInstruction = "";
  if (userOutline && userOutline.trim().length > 10) {
      outlineInstruction = `
QUAN TRỌNG - TUÂN THỦ DÀN Ý:
Giáo viên đã duyệt dàn ý chi tiết dưới đây. Hãy BÁM SÁT cấu trúc này để viết nội dung, phát triển ý từ các gạch đầu dòng này:

${userOutline}
      `;
  }

  // 5. Build the "History" string from previous completed sections
  let historyContext = "";
  
  if (targetSection !== SectionId.INTRODUCTION) {
    historyContext += "\nNỘI DUNG ĐÃ VIẾT Ở CÁC PHẦN TRƯỚC (Sử dụng để đảm bảo tính logic và liên kết):\n";
    
    if (allSections[SectionId.INTRODUCTION].isCompleted) {
      historyContext += `\n--- PHẦN A: MỞ ĐẦU ---\n${allSections[SectionId.INTRODUCTION].content}\n`;
    }
    
    if (targetSection === SectionId.SOLUTIONS || targetSection === SectionId.CONCLUSION) {
       if (allSections[SectionId.REALITY].isCompleted) {
        historyContext += `\n--- PHẦN B (I & II): CƠ SỞ LÝ LUẬN & THỰC TRẠNG ---\n${allSections[SectionId.REALITY].content}\n`;
      }
    }

    if (targetSection === SectionId.CONCLUSION) {
      if (allSections[SectionId.SOLUTIONS].isCompleted) {
        historyContext += `\n--- PHẦN B (III): CÁC GIẢI PHÁP ---\n${allSections[SectionId.SOLUTIONS].content}\n`;
      }
    }
  }

  // 6. Define specific instructions for the Target Section based on the Standard SKKN Structure
  let taskInstruction = "";
  
  switch (targetSection) {
    case SectionId.INTRODUCTION:
      taskInstruction = `
NHIỆM VỤ CỦA BẠN: Viết toàn bộ "PHẦN A. MỞ ĐẦU".

QUAN TRỌNG - VAI TRÒ & GIỌNG VĂN:
- Bạn là một giáo viên cốt cán (key teacher), dày dặn kinh nghiệm, đã có nhiều SKKN đạt giải.
- Hãy thể hiện sự trăn trở của một người làm nghề trước những khó khăn thực tại.

CẤU TRÚC YÊU CẦU CHI TIẾT (Nếu không có Dàn ý riêng ở trên, hãy theo sườn này):
1. Lý do chọn đề tài.
2. Mục tiêu nghiên cứu.
3. Đối tượng và phạm vi nghiên cứu.
4. Phương pháp nghiên cứu.
5. Tính mới, tính sáng tạo.
`;
      break;

    case SectionId.REALITY:
      taskInstruction = `
NHIỆM VỤ CỦA BẠN: Viết "PHẦN B. NỘI DUNG" - Bao gồm: 1. Cơ sở lý luận và 2. Cơ sở thực tiễn.

YÊU CẦU ĐẶC BIỆT CHO PHẦN THỰC TRẠNG (Mục 2):
Phải viết thật sâu sắc, có số liệu minh chứng, văn phong chuẩn mực của giáo viên có kinh nghiệm.
Nếu người dùng chưa cung cấp số liệu cụ thể, hãy TỰ GIẢ ĐỊNH số liệu hợp lý với khối lớp ${projectInfo.grade} để bài viết thuyết phục.
`;
      break;

    case SectionId.SOLUTIONS:
      taskInstruction = `
NHIỆM VỤ CỦA BẠN: Viết "PHẦN B. NỘI DUNG" - Mục 3: CÁC BIỆN PHÁP THỰC HIỆN. Đây là linh hồn của sáng kiến.

CẤU TRÚC BẮT BUỘC (Phải chia rõ 2 phần lớn):

I. CÁC BIỆN PHÁP CỤ THỂ
   - Trình bày 4-5 biện pháp chính.
   - Mỗi biện pháp phải rõ ràng: Tên -> Mục đích -> Cách làm -> Ví dụ.
   - KHÔNG được đưa phần "Điểm mới" vào trong từng biện pháp.

II. TÍNH MỚI VÀ TÍNH SÁNG TẠO (Nằm ở cuối, sau các biện pháp)
   Phải phân tích đủ 4 khía cạnh:
   1. Điểm mới về đối tượng áp dụng (Mở rộng hay thu hẹp? Phù hợp đối tượng nào?).
   2. Điểm mới về phương pháp tổ chức (Cách thức mới so với truyền thống).
   3. Điểm mới về nội dung kiến thức (Cập nhật cái gì?).
   4. Điểm mới về công cụ, phương tiện (Ứng dụng công nghệ/đồ dùng gì?).

VAI TRÒ & PHONG CÁCH (ANTI-ROBOTIC):
- Văn phong: Mạch lạc, sư phạm, mang tính "cầm tay chỉ việc". Tuyệt đối tránh lý thuyết suông.
- So sánh liên tục: Trước đây làm thế nào (bất cập) -> Bây giờ làm thế nào (hiệu quả).
`;
      break;

    case SectionId.CONCLUSION:
      taskInstruction = `
NHIỆM VỤ CỦA BẠN: Viết "PHẦN C: KẾT LUẬN VÀ KIẾN NGHỊ" (Bao gồm cả đánh giá hiệu quả và phụ lục).
Đây là phần đóng lại hồ sơ, cần viết GỌN GÀNG - SÚC TÍCH - CHUẨN MỰC HÀNH CHÍNH (Văn phong báo cáo gửi cấp trên).
`;
      break;
      
    default:
      return "Invalid Section";
  }

  // 7. Combine everything into the final prompt
  const fullPrompt = `
Bạn là một chuyên gia viết Sáng kiến kinh nghiệm (SKKN) chuẩn mực, nhưng mang tâm thế của một giáo viên tâm huyết.

${projectContextStr}

${styleContext}

${antiRoboticInstruction}

${outlineInstruction}

${historyContext}

${taskInstruction}
  `;

  try {
    // Replace direct SDK call with a fetch call to our backend.
    const result = await callApi(fullPrompt);
    return result || "Không thể tạo nội dung. Vui lòng thử lại.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Maintain the original error handling behavior by re-throwing a user-friendly error.
    throw new Error("Đã có lỗi xảy ra khi kết nối với AI.");
  }
};
