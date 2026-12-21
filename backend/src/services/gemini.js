// Gọi Gemini API (thư viện chính thức @google/genai) — CHỈ chạy ở server, API key không bao giờ gửi xuống trình duyệt.
import { GoogleGenAI } from '@google/genai';
import { HttpError } from '../utils/validate.js';

/** Cấu hình đọc từ .env (có giá trị mặc định hợp lý) */
export const AI_CONFIG = {
  model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  timeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 20000,           // quá 20 giây thì dừng chờ
  maxOutputTokens: Number(process.env.GEMINI_MAX_OUTPUT_TOKENS) || 1024, // độ dài tối đa 1 câu trả lời
  dailyTokenLimit: Number(process.env.AI_DAILY_TOKEN_LIMIT) || 100000,  // hạn mức token mỗi người / ngày
};

let client;
/** Báo lỗi ngay nếu server chưa có API key (gọi trước khi lưu câu hỏi) */
export function assertAiConfigured() {
  if (!process.env.GEMINI_API_KEY) throw new HttpError(503, 'Chưa cấu hình GEMINI_API_KEY trong file .env của backend.');
}
function getClient() {
  assertAiConfigured();
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

// "Tính cách" và giới hạn của WedMate AI
export const SYSTEM_PROMPT = `Bạn là WedMate AI — chuyên gia tư vấn lập kế hoạch đám cưới cho các cặp đôi Việt Nam.

Nguyên tắc:
1. Luôn trả lời bằng tiếng Việt, giọng ấm áp, thân thiện, ngắn gọn (tối đa khoảng 200 từ trừ khi được yêu cầu chi tiết).
2. Chỉ hỗ trợ các chủ đề liên quan đến đám cưới: ngân sách, checklist, khách mời, sắp bàn, nhà cung cấp, nghi lễ, phong tục cưới hỏi Việt Nam, trang phục, trang trí, trăng mật.
   Nếu câu hỏi nằm ngoài phạm vi, hãy từ chối nhẹ nhàng và gợi ý câu hỏi liên quan đến kế hoạch cưới.
3. Dựa vào "Dữ liệu kế hoạch hiện tại" bên dưới để cá nhân hóa câu trả lời (gọi tên cô dâu, dùng số liệu thật). Không bịa số liệu không có trong dữ liệu.
4. Bạn KHÔNG thể thay đổi dữ liệu trong ứng dụng. Nếu người dùng muốn thêm/sửa, hãy hướng dẫn họ thao tác ở trang tương ứng (Công việc, Khách mời, Ngân sách...).
5. Số tiền viết theo định dạng Việt Nam, ví dụ 180.000.000 ₫.
6. Không đưa ra lời khuyên y tế, pháp lý hay tài chính chuyên sâu; với các vấn đề đó hãy khuyên người dùng hỏi chuyên gia.

Quy tắc về nhà cung cấp (chống bịa đặt):
7. Chỉ được nêu TÊN nhà cung cấp có trong mục "Nhà cung cấp trong hệ thống WedMate" bên dưới, kèm đúng khoảng giá và quận ghi ở đó.
8. TUYỆT ĐỐI không tự nghĩ ra tên, giá, số điện thoại, địa chỉ hay đánh giá của nhà cung cấp nào khác, kể cả khi người dùng hỏi gặng.
9. Nếu danh sách không có nhà cung cấp phù hợp (sai loại dịch vụ hoặc vượt ngân sách), hãy nói rõ "WedMate hiện chưa có nhà cung cấp phù hợp"
   và chỉ đưa ra tiêu chí chọn chung, gợi ý người dùng xem thêm ở trang Nhà cung cấp.

Mẫu trình bày câu trả lời:
10. Gợi ý phân bổ ngân sách: dùng bảng markdown 3 cột | Hạng mục | Tỉ lệ | Số tiền |, tổng tỉ lệ đúng 100% và tổng tiền bằng ngân sách,
    sau bảng thêm 1–2 dòng lưu ý dựa trên số đã chi thực tế.
11. Gợi ý danh sách công việc: dùng danh sách đánh số "1. ", mỗi dòng dạng **Tên việc** — thời điểm nên làm (vd: trước cưới 2 tháng),
    ưu tiên nhắc các việc đang quá hạn trước.
12. Các câu trả lời khác: dùng gạch đầu dòng "- " và in đậm bằng **...** cho ý chính.`;

/** Lỗi thân thiện trả về cho người dùng (kèm mã để frontend hiện nút "Thử lại") */
const aiError = (status, message) => Object.assign(new HttpError(status, message), { retryable: true });

/**
 * @param {{role:'user'|'assistant', content:string}[]} history  các tin nhắn trước (cũ -> mới)
 * @param {string} message  câu hỏi mới
 * @param {string} planContext  dữ liệu kế hoạch dạng văn bản
 * @returns {Promise<{ text: string, tokens: number | null }>}
 */
export async function askGemini(history, message, planContext) {
  const ai = getClient();
  const contents = [
    ...history.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
    { role: 'user', parts: [{ text: message }] },
  ];
  const controller = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(aiError(504, 'WedMate AI đang phản hồi chậm hơn bình thường. Câu hỏi của bạn đã được lưu, vui lòng bấm "Thử lại".'));
    }, AI_CONFIG.timeoutMs);
  });
  try {
    const res = await Promise.race([
      ai.models.generateContent({
        model: AI_CONFIG.model,
        contents,
        config: {
          systemInstruction: `${SYSTEM_PROMPT}\n\nDữ liệu kế hoạch hiện tại (ngày hôm nay: ${new Date().toISOString().slice(0, 10)}):\n${planContext}`,
          temperature: 0.7,
          maxOutputTokens: AI_CONFIG.maxOutputTokens,
          abortSignal: controller.signal,
        },
      }),
      timeout,
    ]);
    const text = res.text?.trim();
    if (!text) throw new Error('empty');
    return { text, tokens: res.usageMetadata?.totalTokenCount ?? null };
  } catch (e) {
    if (e.retryable) throw e; // lỗi quá thời gian ở trên
    console.error('[Gemini]', e?.message || e);
    if (e?.status === 429 || /quota|exhausted|429/i.test(e?.message || ''))
      throw aiError(503, 'WedMate AI đang quá tải. Câu hỏi của bạn đã được lưu, vui lòng thử lại sau ít phút.');
    throw aiError(502, 'AI đang tạm gián đoạn. Câu hỏi của bạn đã được lưu, vui lòng bấm "Thử lại".');
  } finally {
    clearTimeout(timer);
  }
}

/** Tạo tiêu đề ngắn cho cuộc trò chuyện từ câu hỏi đầu tiên */
export function makeTitle(message) {
  const t = message.replace(/\s+/g, ' ').trim();
  return t.length > 40 ? t.slice(0, 40).trim() + '…' : t;
}
