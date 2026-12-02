import { z } from "zod";
import { Prisma } from "@prisma/client";
import { available } from "./rentals.js";

const modelInclude = {
  type: true,
  images: { orderBy: { sort_order: "asc" as const } },
  bikes: { include: { station: true } },
};

interface AdviceInput {
  purpose?: string;
  budget?: number;
  station_id?: number;
  type_id?: number;
  start?: Date;
  end?: Date;
}

export async function getAdvice(
  db: Prisma.TransactionClient | any,
  input: AdviceInput
) {
  const rawText = (input.purpose || "").trim();
  const lower = rawText.toLowerCase();
  const norm = lower
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
  const budget = input.budget && input.budget > 0 ? input.budget : 100000;
  const stationId = input.station_id || 1;
  const now = Date.now();
  const s = input.start || new Date(now + 15 * 60000);
  const e = input.end || new Date(now + 135 * 60000);

  // 1. Identify intent & preferred bike type from text
  let preferredType = input.type_id;
  if (!preferredType) {
    if (/tre em|em be|con ong|neo|\bbe\b/.test(norm)) preferredType = 7; // Trẻ em
    else if (/xe doi|\bdoi\b|hai nguoi|2 nguoi|couple|nguoi yeu|ban gai|hen ho|lang man/.test(norm)) preferredType = 8; // Xe đôi
    else if (/nui|dia hinh|mtb|doc|go ghe|leo nui/.test(norm)) preferredType = 2; // Địa hình
    else if (/duong truong|toc do|road|dua|nhanh|the thao/.test(norm)) preferredType = 3; // Đường trường
    else if (/xe\s*(dap\s*)?gap|gap\s*gon|nho\s*gon|gap\s*lai|cop\s*xe|metro|bo\s*cop/.test(norm)) preferredType = 5; // Xe gấp
    else if (/dien|tro luc|e-bike|khong ton suc|\bpin\b|\bsac\b/.test(norm)) preferredType = 6; // Xe trợ lực điện
    else if (/touring|phuot|duong dai|da ngoai/.test(norm)) preferredType = 4; // Touring
    else if (/hoc sinh|sinh vien|di lam|pho|dao|cong vien|tiet kiem|nhe nhang/.test(norm)) preferredType = 1; // Thành phố
  }

  // 2. Fetch all active models from DB
  const allModels = await db.bikeModel.findMany({
    include: modelInclude,
  });

  // 3. Find candidates matching station, availability and budget
  const matchCandidates = async (typeFilter?: number) => {
    const list = typeFilter
      ? allModels.filter((m: any) => m.type_id === typeFilter)
      : allModels;
    const res: any[] = [];
    for (const m of list) {
      const bs = await available(db, m.id, stationId, s, e);
      const b = bs.find((b: any) => b.price_per_hour <= budget);
      if (b) {
        res.push({ ...m, matched_rate: b.price_per_hour });
      }
    }
    return res;
  };

  let candidates = await matchCandidates(preferredType);

  // If no candidates in specific type, relax to all types at this station within budget
  if (candidates.length === 0) {
    candidates = await matchCandidates(undefined);
  }

  // If still empty (e.g. low budget or station out of stock), provide closest active models from DB
  if (candidates.length === 0) {
    candidates = allModels
      .filter((m: any) => !preferredType || m.type_id === preferredType)
      .slice(0, 3)
      .map((m: any) => ({
        ...m,
        matched_rate:
          m.bikes && m.bikes.length > 0
            ? Math.min(...m.bikes.map((b: any) => b.price_per_hour))
            : 20000,
      }));
  }

  // 4. Default Domain Expert rule responses
  let explanation =
    "Dưới đây là các mẫu xe phù hợp nhất với nhu cầu và ngân sách của bạn tại trạm:";
  let chosen = candidates.slice(0, 3);
  let mode = "Gợi ý theo bộ lọc";

  // Match domain knowledge patterns with precise context
  if (
    /^(chao|xin chao|hi\b|hello|alo\b|hey\b|he lo|co ai|ad oi|admin|ban la ai|chao ban)/i.test(norm) ||
    lower.length < 2
  ) {
    explanation =
      "👋 Chào bạn! Mình là Trợ lý AI Bike Rental 🚴. Mình có thể giúp bạn giải đáp mọi thắc mắc: bảng giá (15k-60k/h), vị trí 6 trạm trung tâm TP.HCM, quy trình nhận/trả xe không cần cọc, cách xử lý khi trả trễ, hoặc gợi ý mẫu xe tốt nhất theo nhu cầu. Bạn đang muốn tìm xe cho mục đích gì?";
  } else if (
    /tra muon|ve muon|den muon|qua gio|tra tre|nop tre|phu phi|\bphat\b|bi phat|tre gio|qua han/i.test(norm)
  ) {
    explanation =
      "⏱️ Quy định về trả xe trễ hạn:\n• Hệ thống tính cước tối thiểu 1 giờ và làm tròn theo mốc giờ tiếp theo.\n• Nếu trả xe sau giờ kết thúc đã đặt, thời gian quá hạn sẽ được tính phụ phí là 120% đơn giá theo giờ đã chốt.\n• Bạn có thể theo dõi thời gian và trạng thái trực tiếp trên màn hình 'Đơn thuê' để trả xe đúng giờ nhé!";
  } else if (
    /cach thue|thu tuc|nhan xe|tra xe|huong dan|quy trinh|lam sao|cccd|giay to|dat coc|tien coc|dieu kien/i.test(norm)
  ) {
    explanation =
      "🚴 Quy trình thuê xe thông minh chỉ với 4 bước đơn giản:\n1. Chọn mẫu xe và trạm nhận xe thuận tiện trên bản đồ.\n2. Chọn thời gian thuê (tối thiểu 1 giờ), giá snapshot được cố định ngay.\n3. Đến trạm trong khung giờ, bấm 'Nhận xe mô phỏng' để mở khóa và bắt đầu chuyến đi.\n4. Trả xe tại bất kỳ trạm nào trong 6 trạm của hệ thống, bấm 'Trả xe' và xác nhận thanh toán (hoàn toàn không giữ CCCD gốc hay tiền cọc)!";
  } else if (
    /\bgia\b|bao nhieu|bang gia|chi phi|gia re|dat do|\bcuoc\b|bao nhieu tien|gia ca/i.test(norm)
  ) {
    explanation =
      "💰 Bảng giá thuê xe niêm yết tại Bike Rental (15.000 – 60.000 đ/giờ):\n• Xe thành phố & Xe gấp: 15.000 – 25.000 đ/h (Thống Nhất, Asama, Trinx).\n• Xe địa hình (MTB) & Đường trường (Road): 35.000 – 50.000 đ/h (Giant, Trek).\n• Xe đạp đôi (Tandem): 35.000 – 45.000 đ/h (phù hợp cặp đôi, bạn thân).\n• Xe trợ lực điện (E-Bike): 50.000 – 60.000 đ/h (pin dung lượng cao 40-60km).\nGiá được chốt cố định khi đặt xe, không tăng giá cuối tuần hay giờ cao điểm!";
  } else if (
    /tram|dia chi|o dau|vi tri|cho nao|quan 1|quan 4|quan 7|go vap|bach dang|thao cam vien|tao dan|nha rong|gia dinh|phu my hung|gio mo|mo cua|dong cua/i.test(norm)
  ) {
    explanation =
      "📍 Hệ thống 6 trạm trung tâm phục vụ từ 05:00 – 22:00 hàng ngày:\n1. Trạm Bến Bạch Đằng: 10B Tôn Đức Thắng, P. Bến Nghé, Quận 1.\n2. Trạm Thảo Cầm Viên: 2 Nguyễn Bỉnh Khiêm, P. Bến Nghé, Quận 1.\n3. Trạm Công viên Tao Đàn: Đường Trương Định, P. Bến Thành, Quận 1.\n4. Trạm Bến Nhà Rồng: 1 Nguyễn Tất Thành, Phường 12, Quận 4.\n5. Trạm Công viên Gia Định: Đường Hoàng Minh Giám, Gò Vấp.\n6. Trạm Phú Mỹ Hưng: Cầu Ánh Sao, Tân Phú, Quận 7.\nBạn có thể lấy xe ở một trạm và trả ở bất kỳ trạm nào khác trong hệ thống!";
  } else if (
    /thanh toan|tra tien|hinh thuc thanh toan|chuyen khoan|momo|vnpay|tien mat|the visa|the atm|vi dien tu/i.test(norm)
  ) {
    explanation =
      "💳 Phương thức thanh toán tại Bike Rental:\n• Hỗ trợ thanh toán mô phỏng tiện lợi qua Ví MoMo, VNPay, chuyển khoản ngân hàng hoặc thẻ ATM/Visa.\n• Hệ thống chốt cước minh bạch theo thời gian thực khi bạn bấm 'Trả xe' tại trạm, không thu thêm bất kỳ phụ phí ẩn nào!";
  } else if (
    /su co|hong xe|hu xe|thung lop|thung xam|be banh|va xe|cuu ho|hotline|khoa xe|mu bao hiem|an toan/i.test(norm)
  ) {
    explanation =
      "🛠️ Hỗ trợ kỹ thuật & An toàn chuyến đi:\n• Tất cả xe tại trạm đều trang bị khóa điện tử an toàn, chuông báo, đèn phản quang và có sẵn mũ bảo hiểm đạt chuẩn.\n• Nếu gặp sự cố kỹ thuật hay thủng xăm trên đường, bạn chỉ cần liên hệ Hotline hỗ trợ trên app (1900 6868), đội kỹ thuật lưu động sẽ hỗ trợ đổi xe hoặc xử lý tận nơi trong 15-20 phút.";
  } else if (
    /tro luc|xe dien|e-bike|\bpin\b|\bsac\b|khong ton suc/i.test(norm)
  ) {
    explanation =
      "⚡ Dòng xe đạp trợ lực điện (E-Bike) cao cấp:\n• Trang bị động cơ mô-tơ điện thông minh tự động trợ lực khi bạn đạp, giúp leo dốc cầu vượt nhẹ nhàng.\n• Pin Lithium-ion dung lượng lớn, quãng đường di chuyển 40 – 60 km cho một lần sạc.\n• Tốc độ trợ lực an toàn tối đa 25 km/h, có màn hình LED hiển thị mức pin.\n• Các dòng xe tiêu biểu: Giant Entour E+, Trek Verve+ 2, Martin 107 E-Bike (50k - 60k/h):";
  } else if (
    /xe doi|\bdoi\b|hai nguoi|2 nguoi|nguoi yeu|couple|hen ho|lang man/i.test(norm)
  ) {
    explanation =
      "👫 Xe đạp đôi (Tandem) - Trải nghiệm lãng mạn & gắn kết:\n• Thiết kế 2 chỗ ngồi đồng bộ với khung thép chịu lực cao cấp và 2 bộ bàn đạp nhịp nhàng.\n• Rất thích hợp cho các cặp đôi dạo phố đêm Bến Bạch Đằng, ngắm cảnh Cầu Ánh Sao hay dạo mát Công viên Tao Đàn.\n• Giá thuê chỉ từ 35.000 – 45.000 đ/giờ:";
  } else if (
    /hoc sinh|sinh vien|tiet kiem|di lam|binh dan|gia re/i.test(norm)
  ) {
    explanation =
      "🎓 Dòng xe City Bike tiết kiệm cho Học sinh - Sinh viên & Đi làm:\n• Thiết kế thanh thoát, yên xe êm ái, trang bị sẵn giỏ xe để balo sách vở và bình nước tiện lợi.\n• Mức giá cực kỳ sinh viên: chỉ 15.000 – 20.000 đ/giờ (Thống Nhất City, Asama Rainbow, Trinx Free):";
  } else if (
    /the thao|toc do|\bdua\b|leo nui|dia hinh|mtb|road|ren luyen|tap the duc/i.test(norm)
  ) {
    explanation =
      "🏁 Dòng xe Thể thao & Chinh phục địa hình:\n• Road Bike (xe đua): Khung nhôm/carbon siêu nhẹ, lốp mảnh giảm ma sát, lướt gió tốc độ cao trên đường trường.\n• Mountain Bike (MTB): Bộ truyền động nhiều tốc độ Shimano, phuộc nhún giảm chấn vượt đường gồ ghề dốc đá êm ái.\n• Dưới đây là các mẫu xe thể thao chất lượng cao:";
  } else if (
    /tre em|em be|con ong|\bbe\b/i.test(norm)
  ) {
    explanation =
      "👶 Xe đạp trẻ em an toàn cho bé:\n• Khung xe chắc chắn, phanh nhạy êm tay, có bánh phụ hỗ trợ giữ thăng bằng an toàn cho các bé từ 4-10 tuổi.\n• Lý tưởng để bé vận động ngoài trời tại các công viên Gia Định, Tao Đàn hay bờ sông Bạch Đằng (giá từ 15k-20k/h):";
  } else if (
    /xe\s*(dap\s*)?gap|gap\s*gon|nho\s*gon|gap\s*lai|cop\s*xe|metro|bo\s*cop/i.test(norm)
  ) {
    explanation =
      "🚲 Xe đạp gấp nhỏ gọn & tiện lợi:\n• Dễ dàng gấp gọn chỉ trong 10 giây, thuận tiện mang lên tàu điện Metro hoặc bỏ cốp ô tô cho những chuyến dã ngoại cuối tuần (Java Fit, Trinx Dolphin giá 25k/h):";
  } else if (
    /de xuat|goi y|tu van|tim xe|co xe nao|mau xe/i.test(norm)
  ) {
    explanation =
      "🚴 Dựa trên đội xe sẵn sàng và chất lượng cao nhất tại trạm, mình đề xuất các mẫu xe nổi bật và phù hợp nhất cho chuyến đi của bạn:";
  } else {
    explanation =
      "Chào bạn! Mình là Trợ lý AI Bike Rental 🚴. Về câu hỏi của bạn, mình luôn sẵn sàng đồng hành cùng bạn trên mọi hành trình giao thông xanh! Hệ thống phục vụ thuê xe từ 15k/h tại 6 trạm TP.HCM với đầy đủ các dòng xe: dạo phố, thể thao, xe đôi, xe trợ lực điện. Dưới đây là các mẫu xe nổi bật bạn có thể tham khảo ngay:";
  }

  // 5. If GEMINI_API_KEY is configured, call Gemini 2.5 API for natural conversational Q&A + recommendations
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
  if (apiKey) {
    try {
      const [stations, coupons] = await Promise.all([
        db.station.findMany({
          select: { id: true, name: true, address: true },
          orderBy: { id: "asc" },
        }),
        db.coupon.findMany({
          where: { active: true },
          select: { code: true, title: true, electric_only: true },
        }),
      ]);

      const catalogBrief = allModels.slice(0, 35).map((m: any) => ({
        id: m.id,
        name: m.name,
        brand: m.brand,
        type: m.type?.name || "Xe đạp",
        price:
          m.bikes && m.bikes.length > 0
            ? Math.min(...m.bikes.map((b: any) => b.price_per_hour))
            : 20000,
      }));

      const systemInstruction = `Bạn là Trợ lý AI của ứng dụng Bike Rental tại TP. Hồ Chí Minh.
Trả lời ngắn gọn, tự nhiên, lịch sự bằng tiếng Việt (2–4 câu), không dùng markdown rườm rà.
Thông tin hệ thống:
- Giờ mở cửa: 05:00 – 22:00 hàng ngày. Có thể lấy xe ở 1 trạm và trả ở trạm khác.
- Giá thuê: 15.000 – 60.000 đ/giờ (tối thiểu 1 giờ, làm tròn lên theo giờ; quá hạn tính phụ phí). Không cần giữ CCCD gốc hay cọc tiền mặt.
- Danh sách trạm: ${stations.map((st: any) => `${st.name} (${st.address})`).join("; ")}.
- Mã ưu đãi: ${coupons.map((c: any) => `${c.code}: ${c.title}`).join("; ")}.
Quy tắc trả về JSON:
- Luôn trả JSON đúng schema {"reply": string, "ids": number[]}.
- Nếu người dùng chỉ chào hỏi hoặc hỏi thông tin cơ bản (giá, trạm, cách thuê, trả trễ, mã giảm giá, thanh toán, câu hỏi chung), hãy giải đáp rõ ràng và để "ids": [].
- Chỉ điền 1 đến 3 id mẫu xe từ Danh sách xe khi người dùng muốn tìm/gợi ý xe phù hợp.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`,
        {
          method: "POST",
          signal: AbortSignal.timeout(15000),
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `Câu hỏi/Nhu cầu của khách: "${rawText || "Tư vấn thuê xe đạp"}"\nNgân sách tối đa: ${budget} đ/giờ\nTrạm ưu tiên ID: ${stationId}\nDanh sách xe: ${JSON.stringify(catalogBrief)}`,
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT",
                properties: {
                  reply: { type: "STRING" },
                  ids: { type: "ARRAY", items: { type: "INTEGER" } },
                },
                required: ["reply", "ids"],
              },
              temperature: 0.4,
              maxOutputTokens: 500,
              thinkingConfig: { thinkingBudget: 0 },
            },
          }),
        }
      );

      if (response.ok) {
        const raw: any = await response.json();
        const rawTextOut = (raw?.candidates?.[0]?.content?.parts || [])
          .map((p: any) => p?.text || "")
          .join("")
          .trim()
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/```$/i, "")
          .trim();

        const parsed = z
          .object({
            reply: z.string(),
            ids: z.array(z.coerce.number().int()).optional().default([]),
          })
          .parse(JSON.parse(rawTextOut));

        if (parsed.reply.trim()) {
          explanation = parsed.reply.trim();
        }
        const pickedIds = parsed.ids.slice(0, 3);
        if (pickedIds.length === 0) {
          chosen = [];
        } else {
          const valid = allModels
            .filter((m: any) => pickedIds.includes(m.id))
            .map((m: any) => ({
              ...m,
              matched_rate:
                m.bikes && m.bikes.length > 0
                  ? Math.min(...m.bikes.map((b: any) => b.price_per_hour))
                  : 20000,
            }));
          if (valid.length > 0) {
            chosen = valid;
          }
        }
        mode = "Gợi ý AI";
      } else {
        const errBody = await response.text().catch(() => "");
        console.warn(`Gemini ${modelName} HTTP ${response.status}: ${errBody.slice(0, 200)}`);
      }
    } catch (err: any) {
      console.warn(`Gemini ${modelName} fallback:`, err?.message || err);
    }
  }

  return {
    mode,
    explanation,
    reply: explanation,
    models: chosen,
  };
}
