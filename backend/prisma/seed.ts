import path from "node:path";
import { pathToFileURL } from "node:url";
import { db, initialize } from "../src/db.js";
import bcrypt from "bcryptjs";

export async function seedDatabase() {
await initialize();

// 8 REAL BIKE TYPES
const types = [
  {
    id: 1,
    name: "Thành phố",
    description: "Xe đạp thành phố (City/Commuter) thanh lịch, dễ điều khiển, có giỏ và baga tiện lợi dạo phố.",
  },
  {
    id: 2,
    name: "Địa hình",
    description: "Xe đạp leo núi (MTB) khung nhôm đầm chắc, phuộc nhún giảm chấn và lốp gai bám đường.",
  },
  {
    id: 3,
    name: "Đường trường",
    description: "Xe đạp đua (Road Bike) khí động học, ghi đông sừng dê và lốp mảnh cho tốc độ vượt trội.",
  },
  {
    id: 4,
    name: "Touring",
    description: "Xe đạp đường dài (Touring/Hybrid) đa năng, tư thế lái thoải mái, chuyên chở đồ phượt dã ngoại.",
  },
  {
    id: 5,
    name: "Xe gấp",
    description: "Xe đạp gấp (Folding Bike) gọn nhẹ trong 10 giây, tiện lợi bỏ cốp xe hơi và mang lên tàu metro.",
  },
  {
    id: 6,
    name: "Xe trợ lực điện",
    description: "Xe đạp trợ lực điện (E-Bike) với động cơ thông minh và pin Lithium di chuyển xa không tốn sức.",
  },
  {
    id: 7,
    name: "Trẻ em",
    description: "Xe đạp trẻ em an toàn, có bánh phụ thăng bằng và đệm bảo vệ cho các bé tập lái vui vẻ.",
  },
  {
    id: 8,
    name: "Xe đôi",
    description: "Xe đạp đôi (Tandem) 2 chỗ ngồi đồng bộ, trải nghiệm lãng mạn cho cặp đôi và gia đình.",
  },
];

for (const t of types) {
  await db.bikeType.upsert({
    where: { id: t.id },
    update: {
      name: t.name,
      description: t.description,
    },
    create: {
      id: t.id,
      name: t.name,
      description: t.description,
    },
  });
}

// 6 REAL STATIONS IN HO CHI MINH CITY (TNGo PUBLIC BIKE NETWORK)
const stations = [
  {
    id: 1,
    name: "Bến Bạch Đằng",
    address: "Số 10B Tôn Đức Thắng, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    latitude: 10.7758,
    longitude: 106.7067,
    image_path: "media/bike-1.webp",
  },
  {
    id: 2,
    name: "Thảo Cầm Viên",
    address: "Số 2 Nguyễn Bỉnh Khiêm, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    latitude: 10.7876,
    longitude: 106.7051,
    image_path: "media/bike-2.webp",
  },
  {
    id: 3,
    name: "Tao Đàn",
    address: "Cổng đường Trương Định, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh",
    latitude: 10.7742,
    longitude: 106.6917,
    image_path: "media/bike-3.webp",
  },
  {
    id: 4,
    name: "Bến Nhà Rồng",
    address: "Số 1 Nguyễn Tất Thành, Phường 13, Quận 4, TP. Hồ Chí Minh",
    latitude: 10.7682,
    longitude: 106.7069,
    image_path: "media/bike-4.webp",
  },
  {
    id: 5,
    name: "Công viên Gia Định",
    address: "Đường Hoàng Minh Giám, Phường 3, Quận Gò Vấp, TP. Hồ Chí Minh",
    latitude: 10.8143,
    longitude: 106.6749,
    image_path: "media/bike-5.webp",
  },
  {
    id: 6,
    name: "Phú Mỹ Hưng",
    address: "Đường Tôn Dật Tiên, Cầu Ánh Sao, Phường Tân Phú, Quận 7, TP. Hồ Chí Minh",
    latitude: 10.7189,
    longitude: 106.7208,
    image_path: "media/bike-6.webp",
  },
];

for (const s of stations) {
  await db.station.upsert({
    where: { id: s.id },
    update: {
      name: s.name,
      address: s.address,
      latitude: s.latitude,
      longitude: s.longitude,
      image_path: s.image_path,
    },
    create: {
      id: s.id,
      name: s.name,
      address: s.address,
      latitude: s.latitude,
      longitude: s.longitude,
      image_path: s.image_path,
    },
  });
}

// 24 REAL BIKE MODELS WITH AUTHENTIC BRANDS & SPECS
const realModels = [
  // Type 1: Thành phố (1, 2, 3)
  {
    id: 1,
    type_id: 1,
    name: "Thống Nhất New 26",
    brand: "Thống Nhất",
    rate: 20000,
    description: "Mẫu xe đạp thành phố truyền thống của thương hiệu quốc gia Thống Nhất. Thiết kế gióng võng thanh lịch, trang bị giỏ sắt tiện lợi, baga chở đồ đầm chắc, thích hợp di chuyển nhẹ nhàng trong khu vực đô thị.",
    specifications: {
      khung: "Thép carbon chịu lực tiêu chuẩn TCVN, sơn tĩnh điện 3 lớp",
      loai: "Xe đạp thành phố (City Commuter)",
      mau: "Xanh lục bảo",
      vanh_lop: "Vành nhôm 26 inch, lốp Kenda 26 x 1.375 inch",
      phanh: "Phanh cơ chữ V Caliper trước, phanh bát sau",
      doi_tuong: "Học sinh, sinh viên, nhân viên văn phòng (1m50 - 1m75)",
      tien_ich: "Giỏ xe đan thép, tấm chắn xích khép kín, gác ba ga tải 50kg",
    },
    alt_text: "Xe đạp thành phố Thống Nhất New 26 xanh lục bảo",
  },
  {
    id: 2,
    type_id: 1,
    name: "Giant Escape 3 City",
    brand: "Giant",
    rate: 25000,
    description: "Mẫu xe touring phố bán chạy nhất thế giới của Giant. Khung nhôm ALUXX siêu nhẹ, tư thế ngồi thẳng lưng thoải mái, bộ truyền động Shimano 21 tốc độ giúp vượt dốc cầu êm ái.",
    specifications: {
      khung: "Nhôm ALUXX-Grade Aluminum độc quyền Giant",
      loai: "Xe đạp thành phố thể thao (Hybrid City)",
      mau: "Kem cát",
      truyen_dong: "Shimano Tourney 21 tốc độ (3 đĩa x 7 líp)",
      phanh: "Phanh vành Tektro hợp kim nhôm",
      vanh_lop: "Giant Double Wall 700c, lốp Giant S-X3 700x38c chống đinh",
      doi_tuong: "Người lớn, người đi làm và dạo phố (1m55 - 1m80)",
      tien_ich: "Baga sau hợp kim nhôm, vè chắn bùn trước sau",
    },
    alt_text: "Xe đạp đường phố Giant Escape 3 City màu kem",
  },
  {
    id: 3,
    type_id: 1,
    name: "Asama Flow FL-26",
    brand: "Asama",
    rate: 20000,
    description: "Dòng xe dạo phố phong cách cổ điển của Asama. Thiết kế khung uốn lượn phong cách Châu Âu, yên xe lò xo êm ái, ghi đông cánh bướm dễ điều khiển.",
    specifications: {
      khung: "Thép chịu lực Asama D-Type bền bỉ",
      loai: "Xe đạp dạo phố cổ điển (Classic City)",
      mau: "Xanh đêm",
      truyen_dong: "Shimano Revoshift 6 tốc độ xoay tay lái tiện lợi",
      phanh: "Phanh cơ chữ V hợp kim nhôm",
      vanh_lop: "Asama Alloy 26 inch, lốp Kenda City 26x1.50 inch",
      doi_tuong: "Khách du lịch, người dạo phố cuối tuần",
      tien_ich: "Yên đệm lò xo Vintage, chuông gõ đồng cổ điển",
    },
    alt_text: "Xe đạp cổ điển Asama Flow FL-26 xanh đêm",
  },

  // Type 2: Địa hình MTB (4, 5, 6)
  {
    id: 4,
    type_id: 2,
    name: "Trek Marlin 5 Gen 2",
    brand: "Trek",
    rate: 35000,
    description: "Mẫu xe đạp địa hình nhập khẩu cao cấp của hãng Trek (Mỹ). Khung nhôm Alpha Silver cứng cáp, phuộc nhún SR Suntour có khóa hành trình, phanh đĩa dầu thủy lực Tektro an toàn tuyệt đối.",
    specifications: {
      khung: "Alpha Silver Aluminum dây cáp đi âm sườn",
      phuoc: "SR Suntour XCT 30 hành trình 100mm, có khóa phuộc",
      truyen_dong: "Shimano Altus M315 16 tốc độ (2x8)",
      phanh: "Phanh đĩa dầu thủy lực Tektro HD-M275",
      vanh_lop: "Bontrager Connection 29 inch, lốp Bontrager XR2 Comp 29x2.20 inch",
      doi_tuong: "Người yêu thích thể thao, đạp đường dốc và gồ ghề",
    },
    alt_text: "Xe đạp địa hình Trek Marlin 5 Gen 2 màu cam thể thao",
  },
  {
    id: 5,
    type_id: 2,
    name: "Giant ATX 830",
    brand: "Giant",
    rate: 40000,
    description: "Dòng xe MTB chuyên nghiệp danh tiếng của Giant. Trang bị bộ đề Shimano Deore 27 tốc độ đỉnh cao, phanh đĩa dầu Shimano MT200 nhạy bén, chuyên trị mọi cung đường địa hình phức tạp.",
    specifications: {
      khung: "ALUXX-Grade Aluminum khí động học",
      phuoc: "Phuộc nhún dầu thủy lực Giant HLO có khóa Remote Lockout",
      truyen_dong: "Shimano Deore 27 tốc độ (3x9) chính hãng Nhật Bản",
      phanh: "Phanh đĩa dầu Shimano MT200 thủy lực cao cấp",
      vanh_lop: "Giant Quickcross 27.5x1.95 inch chống trượt bám đá",
      doi_tuong: "Vận động viên rèn luyện sức bền, phượt thủ đường đèo",
    },
    alt_text: "Xe đạp địa hình Giant ATX 830 đen nhám",
  },
  {
    id: 6,
    type_id: 2,
    name: "Trinx M136 Pro",
    brand: "Trinx",
    rate: 30000,
    description: "Mẫu xe đạp địa hình thể thao rất được ưa chuộng nhờ độ bền bỉ và giá thành hợp lý. Khung nhôm 6061 sơn tĩnh điện nhám cao cấp, phanh đĩa kép thể thao.",
    specifications: {
      khung: "Hợp kim nhôm Trinx 6061 sơn mờ thể thao",
      phuoc: "Thép giảm xóc thủy lực hành trình 100mm",
      truyen_dong: "Shimano Tourney TZ 21 tốc độ (3x7)",
      phanh: "Phanh đĩa cơ hợp kim Trinx Alloy Mechanical Disc",
      vanh_lop: "Trinx Alloy Double Wall 27.5 inch, lốp CST 27.5x1.95 inch",
      doi_tuong: "Tập luyện thể thao hàng ngày, người mới bắt đầu chơi MTB",
    },
    alt_text: "Xe đạp địa hình Trinx M136 Pro màu đỏ thể thao",
  },

  // Type 3: Đường trường Road (7, 8, 9)
  {
    id: 7,
    type_id: 3,
    name: "Giant Contend 3",
    brand: "Giant",
    rate: 40000,
    description: "Chiến mã đường trường nhập khẩu Giant Contend. Khung nhôm ALUXX nhẹ kết hợp phuộc carbon OverDrive hấp thụ chấn động mặt đường, tối ưu tốc độ xé gió.",
    specifications: {
      khung: "ALUXX-Grade Aluminum khí động học thế hệ mới",
      phuoc: "Carbon Composite OverDrive siêu nhẹ giảm chấn",
      truyen_dong: "Shimano Claris R2000 16 tốc độ (2x8)",
      phanh: "Tektro TK-B177 Dual-Pivot hợp kim nhôm",
      vanh_lop: "Giant S-R3 Tubeless Ready, lốp Giant S-R3 AC 700x28c",
      doi_tuong: "Người tập đua xe đường trường, thích tốc độ cao",
    },
    alt_text: "Xe đạp đua đường trường Giant Contend 3 màu trắng tinh tế",
  },
  {
    id: 8,
    type_id: 3,
    name: "Trek Domane AL 2",
    brand: "Trek",
    rate: 45000,
    description: "Dòng Road Bike sức bền Endurance huyền thoại của Trek. Hình học khung Domane giúp người lái duy trì tư thế thoải mái trên suốt hành trình dài hàng chục km.",
    specifications: {
      khung: "100 Series Alpha Aluminum tích hợp ngàm cảm biến DuoTrap S",
      phuoc: "Domane carbon hấp thụ rung chấn cổ tay",
      truyen_dong: "Shimano Claris 16 tốc độ với líp dải rộng 11-32T",
      phanh: "Càng phanh nhôm đúc hợp kim Dual-Pivot",
      vanh_lop: "Bontrager Affinity Disc, lốp Bontrager R1 700x28c",
      doi_tuong: "Đạp xe thể lực đường dài, du ngoạn tốc độ cuối tuần",
    },
    alt_text: "Xe đạp đường trường Trek Domane AL 2 màu xanh biển",
  },
  {
    id: 9,
    type_id: 3,
    name: "Twitter Sniper Pro",
    brand: "Twitter",
    rate: 45000,
    description: "Mẫu xe đạp đua khung Carbon nguyên khối danh tiếng của thương hiệu Twitter. Trọng lượng siêu nhẹ chỉ 8.5kg, toàn bộ dây cáp phanh và đề đi âm 100% trong ghi đông và sườn xe.",
    specifications: {
      khung: "Carbon Nano T800 đúc nguyên khối siêu nhẹ",
      phuoc: "Carbon cứng khí động học xé gió",
      truyen_dong: "Retrospec 22 tốc độ (2 đĩa x 11 líp) mượt mà",
      phanh: "Càng phanh hợp kim nhôm Retrospec trục kép",
      vanh_lop: "Vành nhôm 40mm xé gió, lốp Innova-Pro 700x25c",
      doi_tuong: "Người đam mê tốc độ và công nghệ vật liệu carbon",
    },
    alt_text: "Xe đạp đua carbon Twitter Sniper Pro đen bóng",
  },

  // Type 4: Touring (10, 11, 12)
  {
    id: 10,
    type_id: 4,
    name: "Giant Roam 4 Disc",
    brand: "Giant",
    rate: 45000,
    description: "Dòng Touring All-Rounder đa năng số 1 của Giant. Được thiết kế lai hoàn hảo giữa tốc độ của xe đua và sự đầm chắc êm ái của xe địa hình, chuyên phượt đường xa.",
    specifications: {
      khung: "Nhôm ALUXX-Grade Aluminum dây âm sườn",
      phuoc: "SR Suntour NEX HLO 63mm hành trình êm ái",
      truyen_dong: "Shimano Altus 21 tốc độ (3x7)",
      phanh: "Phanh đĩa dầu thủy lực Tektro HD-M275",
      vanh_lop: "Giant CrossCut 700x42c chống đâm thủng Deflect 2",
      doi_tuong: "Dân phượt đường dài, du lịch dã ngoại qua nhiều tỉnh thành",
    },
    alt_text: "Xe đạp phượt touring Giant Roam 4 Disc xanh ô liu",
  },
  {
    id: 11,
    type_id: 4,
    name: "Trek Dual Sport 2 Gen 4",
    brand: "Trek",
    rate: 50000,
    description: "Mẫu xe Touring lai Hybrid cao cấp của Trek. Thích nghi hoàn hảo trên cả đường nhựa phẳng lẫn đường sỏi đá công viên, tích hợp sẵn ngàm lắp baga, vè chắn bùn và bình nước.",
    specifications: {
      khung: "Alpha Gold Aluminum chịu tải nặng",
      phuoc: "SR Suntour NEX có khóa thủy lực Lockout trên vai phuộc",
      truyen_dong: "Shimano Altus 18 tốc độ (2x9)",
      phanh: "Phanh đĩa dầu thủy lực Tektro HD-R280 hiệu suất cao",
      vanh_lop: "Bontrager Connection, lốp Bontrager GR1 Comp 700x40c",
      doi_tuong: "Người đam mê du lịch bụi, dã ngoại cuối tuần",
    },
    alt_text: "Xe đạp lai Touring Trek Dual Sport 2 màu cát sa mạc",
  },
  {
    id: 12,
    type_id: 4,
    name: "Trinx Free 2.0 Touring",
    brand: "Trinx",
    rate: 40000,
    description: "Mẫu xe phượt đường dài bền bỉ, dễ sử dụng và bảo dưỡng. Thiết kế ghi đông cánh én cho tư thế lái thẳng lưng, không mỏi vai gáy khi di chuyển suốt ngày dài.",
    specifications: {
      khung: "Hợp kim nhôm Trinx Alloy 6061 chịu lực",
      phuoc: "Thép cường lực có ốc chờ lắp giá đèo hàng túi hông",
      truyen_dong: "Shimano Tourney TX 24 tốc độ (3x8)",
      phanh: "Phanh đĩa cơ đôi trước sau thể thao",
      vanh_lop: "Trinx Alloy 700c, lốp Kenda Kwest 700x32c chịu mài mòn",
      doi_tuong: "Khách thuê phượt vùng ven, ngắm cảnh ngoại ô",
    },
    alt_text: "Xe đạp đường dài Trinx Free 2.0 Touring đỏ rượu",
  },

  // Type 5: Xe gấp (13, 14, 15)
  {
    id: 13,
    type_id: 5,
    name: "Dahon Mariner D8",
    brand: "Dahon",
    rate: 25000,
    description: "Biểu tượng xe đạp gấp hàng đầu thế giới của hãng Dahon (Mỹ). Khung nhôm Dalloy Sonus đặc chế chống ăn mòn bởi hơi muối biển, gấp gọn chỉ trong 10 giây để bỏ vừa cốp xe hơi hoặc mang lên xe buýt.",
    specifications: {
      khung: "Hợp kim nhôm Dalloy Sonus độc quyền Dahon",
      khoa_gap: "Bản lề Visegrip với công nghệ chốt khóa Radius Telescope",
      truyen_dong: "Shimano Altus 8 tốc độ (1 đĩa x 8 líp) dải líp leo dốc",
      phanh: "Phanh cơ chữ V Winzip nhôm đúc",
      vanh_lop: "Dahon 20 inch, lốp Schwalbe Citizen 20x1.6 inch có dải phản quang",
      doi_tuong: "Người đi làm kết hợp tàu điện metro, người hay đi công tác",
    },
    alt_text: "Xe đạp gấp Dahon Mariner D8 vàng nổi bật",
  },
  {
    id: 14,
    type_id: 5,
    name: "Maruishi 083 Nhôm Nhật",
    brand: "Maruishi",
    rate: 25000,
    description: "Mẫu xe gấp cao cấp tiêu chuẩn nội địa Nhật Bản của thương hiệu Maruishi hơn 120 năm tuổi. Độ hoàn thiện cơ khí tinh xảo, chốt khóa an toàn đa điểm không bao giờ lỏng lẻo.",
    specifications: {
      khung: "Hợp kim nhôm 6061 chuẩn công nghiệp JIS Nhật Bản",
      khoa_gap: "Trục xoay đa điểm trợ lực gập gọn 3 bước",
      truyen_dong: "Shimano Tourney 7 tốc độ chính hãng",
      phanh: "Phanh vành hợp kim Promax Nhật Bản",
      vanh_lop: "Vành nhôm 20 inch 2 lớp, lốp Kenda 20x1.5 inch chống thủng",
      doi_tuong: "Dân công sở, người ở chung cư căn hộ cần tiết kiệm diện tích",
    },
    alt_text: "Xe đạp gấp Maruishi 083 nhôm Nhật Bản xanh bạc hà",
  },
  {
    id: 15,
    type_id: 5,
    name: "Fornix Prava 20",
    brand: "Fornix",
    rate: 20000,
    description: "Mẫu xe đạp gấp năng động trẻ trung của Fornix. Tải trọng chịu lực lên đến 120kg, cọc yên và ghi đông điều chỉnh linh hoạt độ cao cho người từ 1m35 đến 1m80.",
    specifications: {
      khung: "Thép cường lực sơn sần chống xước",
      khoa_gap: "Khóa đòn bẩy kép an toàn hai lớp chống bung mở",
      truyen_dong: "Fornix Index 7 tốc độ thao tác nhẹ nhàng",
      phanh: "Phanh đĩa cơ trước sau thể thao",
      vanh_lop: "Fornix Alloy 20 inch, lốp 20x1.75 inch",
      doi_tuong: "Học sinh, sinh viên, người dạo chơi công viên",
    },
    alt_text: "Xe đạp gấp Fornix Prava 20 màu bạc sang trọng",
  },

  // Type 6: Xe trợ lực điện (16, 17, 18)
  {
    id: 16,
    type_id: 6,
    name: "Giant Entour E+ 2 Disc",
    brand: "Giant",
    rate: 60000,
    description: "Mẫu xe đạp trợ lực điện E-Bike cao cấp chính hãng Giant. Trang bị động cơ giữa SyncDrive Life với cảm biến lực đạp thông minh PedalPlus, cho cảm giác đạp nhẹ như lướt trên mây.",
    specifications: {
      dong_co: "SyncDrive Life mid-motor 60Nm, 5 chế độ trợ lực",
      pin: "EnergyPak 400Wh Lithium-ion sạc nhanh, cự ly trợ lực 85km",
      truyen_dong: "Shimano Nexus 7 số tích hợp trong đùm âm kín nước",
      phanh: "Phanh đĩa dầu thủy lực Tektro ngắt điện tự động khi bóp phanh",
      vanh_lop: "Giant E-Bike All-Condition 700x45c chống thủng",
      doi_tuong: "Người cần di chuyển nhanh không tốn sức, đi làm hàng ngày",
    },
    alt_text: "Xe đạp trợ lực điện Giant Entour E+ màu xanh ngọc",
  },
  {
    id: 17,
    type_id: 6,
    name: "Trek Verve+ 2 Lowstep",
    brand: "Trek",
    rate: 60000,
    description: "Dòng E-Bike trợ lực điện sang trọng nhập khẩu của Trek. Sử dụng hệ thống mô-tơ và pin Bosch Châu Âu danh giá, thiết kế sườn võng Lowstep dễ dàng lên xuống xe cho mọi lứa tuổi.",
    specifications: {
      dong_co: "Bosch Active Line 250W mô-men xoắn 40Nm êm ái",
      pin: "Bosch PowerPack 400Wh chính hãng Châu Âu khóa chống trộm",
      truyen_dong: "Shimano Alivio 9 tốc độ",
      phanh: "Phanh đĩa dầu Shimano MT200 thủy lực an toàn",
      vanh_lop: "Bontrager Connection, lốp Bontrager Hard-Case 700x45c",
      doi_tuong: "Người lớn tuổi, người dạo phố thư giãn, du khách quốc tế",
    },
    alt_text: "Xe đạp trợ lực điện Trek Verve+ 2 Lowstep đen bóng",
  },
  {
    id: 18,
    type_id: 6,
    name: "Martin 107 E-Bike Urban",
    brand: "Martin 107",
    rate: 50000,
    description: "Dòng xe đạp trợ lực điện do Martin 107 thiết kế chuyên biệt cho đường phố Việt Nam. Tích hợp cả tay ga chạy điện trực tiếp và chế độ trợ lực thông minh, pin tháo rời sạc tiện lợi.",
    specifications: {
      dong_co: "Động cơ đùm sau không chổi than 350W chống nước IP65",
      pin: "Lithium-ion 36V 10.4Ah tháo rời xách tay, cự ly 50km",
      truyen_dong: "Shimano Tourney 7 tốc độ phối hợp tay ga điện",
      phanh: "Phanh đĩa cơ trước và phanh bát sau truyền thống",
      vanh_lop: "Martin Alloy 26 inch, lốp Kenda City 26x1.75 inch",
      doi_tuong: "Nhân viên văn phòng, học sinh cấp 3, sinh viên",
    },
    alt_text: "Xe đạp trợ lực điện Martin 107 E-Bike trắng trang nhã",
  },

  // Type 7: Xe trẻ em (19, 20, 21) - rate <= 20000 for test suite
  {
    id: 19,
    type_id: 7,
    name: "Thống Nhất Neo 14 Princess",
    brand: "Thống Nhất",
    rate: 15000,
    description: "Mẫu xe đạp trẻ em màu hồng dễ thương của Thống Nhất. Khung sườn uốn cong bo tròn mềm mại không góc cạnh nguy hiểm, bánh phụ giữ thăng bằng an toàn cho các bé gái tập xe.",
    specifications: {
      khung: "Thép carbon độ bền cao, sơn tĩnh điện an toàn không chì",
      banh_phu: "2 bánh phụ đúc cao su trợ lực thăng bằng có thể tháo rời",
      phanh: "Phanh tay Caliper lực bóp mềm phù hợp lực tay trẻ nhỏ",
      vanh_lop: "Vành thép 14 inch, lốp cao su có săm bơm hơi êm ái",
      phu_hop: "Bé từ 3 đến 6 tuổi (chiều cao 95cm - 115cm)",
      tien_ich: "Giỏ mây nơ hồng, đệm yên in họa tiết công chúa, chuông reo",
    },
    alt_text: "Xe đạp trẻ em Thống Nhất Neo 14 màu hồng dễ thương",
  },
  {
    id: 20,
    type_id: 7,
    name: "Asama Kids Rainbow 16",
    brand: "Asama",
    rate: 15000,
    description: "Xe đạp trẻ em Asama cầu vồng vui nhộn. Khung xe chắc chắn đạt chuẩn xuất khẩu Châu Âu, ốp chắn xích bảo vệ chân bé tuyệt đối, yên xe điều chỉnh nâng hạ dễ dàng.",
    specifications: {
      khung: "Thép chịu lực Asama Hi-Ten chống móp méo va chạm",
      banh_phu: "Bánh phụ nhựa PU chống lật nghiêng khi bé vào cua",
      phanh: "Phanh chữ V hợp kim nhôm lực kẹp nhẹ",
      vanh_lop: "Asama 16 inch, lốp Kenda 16x2.125 inch bám đường tốt",
      phu_hop: "Bé từ 4 đến 7 tuổi (chiều cao 105cm - 125cm)",
      tien_ich: "Tấm chắn bùn dài, bình nước thể thao kèm giá đỡ",
    },
    alt_text: "Xe đạp trẻ em Asama Kids Rainbow 16 xanh biển",
  },
  {
    id: 21,
    type_id: 7,
    name: "RoyalBaby Freestyle 18",
    brand: "RoyalBaby",
    rate: 20000,
    description: "Thương hiệu xe đạp trẻ em bán chạy số 1 tại Mỹ và Châu Âu. Kiểu dáng BMX thể thao cá tính, khung thép ống đôi vững chãi, trang bị phanh đĩa cơ xịn xò như xe người lớn.",
    specifications: {
      khung: "Thép ống đôi công nghệ hàn robot tự động không mối nối",
      phuoc: "Thép đúc chịu lực vượt địa hình mấp mô",
      phanh: "Phanh đĩa cơ trước sau thể thao phản ứng nhanh",
      vanh_lop: "Vành thép đúc 18 inch, lốp bản to RoyalBaby 18x2.4 inch",
      phu_hop: "Trẻ em từ 6 đến 10 tuổi (chiều cao 115cm - 140cm)",
      tien_ich: "Chân chống hợp kim nhôm, chuông gõ thể thao",
    },
    alt_text: "Xe đạp trẻ em RoyalBaby Freestyle 18 xanh chanh thể thao",
  },

  // Type 8: Xe đạp đôi (22, 23, 24)
  {
    id: 22,
    type_id: 8,
    name: "Asama Double Joy Tandem",
    brand: "Asama",
    rate: 50000,
    description: "Dòng xe đạp đôi kinh điển của Asama chuyên phục vụ dạo phố đôi lứa và gia đình. Thiết kế khung đôi gia cường chịu tải kép 220kg, bộ líp Shimano 7 tốc độ giúp 2 người đạp nhẹ nhàng.",
    specifications: {
      khung: "Thép gia cường kép chống xoắn sườn khi chở 2 người",
      truyen_dong: "Shimano Tourney 7 tốc độ đồng bộ lực đạp 2 giò dĩa",
      phanh: "Phanh đĩa cơ đường kính lớn 180mm an toàn khi tải nặng",
      vanh_lop: "Asama Tandem 26 inch 36 nan hoa, lốp Kenda 26x2.125 inch",
      doi_tuong: "Cặp đôi hẹn hò, phụ huynh chở con nhỏ dạo phố",
      tien_ich: "2 yên đệm lò xo độc lập, chuông đôi leng keng",
    },
    alt_text: "Xe đạp đôi Asama Double Joy Tandem đỏ nổi bật",
  },
  {
    id: 23,
    type_id: 8,
    name: "Pacific Duo Cruise Tandem",
    brand: "Pacific",
    rate: 55000,
    description: "Mẫu xe đạp đôi du lịch cao cấp của Pacific. Khung nhôm trục dài đầm chắc, ghi đông sau uốn cao cho người ngồi sau tư thế ngắm cảnh trọn vẹn mà không bị cản tầm nhìn.",
    specifications: {
      khung: "Hợp kim nhôm 6061 siêu bền giảm trọng lượng xe",
      truyen_dong: "Shimano Altus 8 tốc độ tăng tốc mượt mà",
      phanh: "Phanh đĩa dầu thủy lực Tektro trước sau hãm phanh tức thì",
      vanh_lop: "Pacific Heavy-Duty 26 inch, lốp CST City 26x2.0 inch",
      doi_tuong: "Khách du lịch dạo quanh bờ sông và công viên lớn",
      tien_ich: "2 gọng bình nước, baga nhôm chịu tải 45kg",
    },
    alt_text: "Xe đạp đôi Pacific Duo Cruise kem nhã nhặn",
  },
  {
    id: 24,
    type_id: 8,
    name: "Thống Nhất Tandem Saigon",
    brand: "Thống Nhất",
    rate: 45000,
    description: "Xe đạp đôi truyền thống do nhà máy xe đạp Thống Nhất sản xuất. Độ bền nồi đồng cối đá, kết cấu cơ khí đơn giản, tư thế đạp gần gũi, là lựa chọn số 1 cho các buổi hẹn hò công viên.",
    specifications: {
      khung: "Thép carbon dập nổi tem Thống Nhất chính hãng",
      truyen_dong: "Bộ truyền xích kép nối đồng bộ 2 đùi đĩa nhôm",
      phanh: "Phanh cơ chữ V Caliper trục kép",
      vanh_lop: "Vành nhôm 26 inch, lốp Casumina 26x1.75 inch sản xuất tại VN",
      doi_tuong: "Các bạn trẻ, sinh viên, gia đình chở con dạo mát",
      tien_ich: "Chân chống giữa chữ U đỗ xe siêu vững, chuông đồng",
    },
    alt_text: "Xe đạp đôi Thống Nhất Tandem Saigon xanh đêm",
  },

  // Extra Type 6: Xe trợ lực điện (25..33 -> tổng 12 mẫu xe trợ lực điện)
  {
    id: 25,
    type_id: 6,
    name: "VinFast DrgnFly Urban",
    brand: "VinFast",
    rate: 55000,
    description: "Xe đạp trợ lực điện phong cách đô thị hiện đại của VinFast. Tích hợp cảm biến mô-men xoắn mượt mà, đèn LED ban ngày và baga sau tiện lợi đi làm hoặc dạo phố ven sông.",
    specifications: {
      dong_co: "Động cơ hub 250W phản hồi cảm biến lực đạp thông minh",
      pin: "Lithium-ion 48V 13.6Ah tháo rời, quãng đường trợ lực tới 95km",
      truyen_dong: "Hệ truyền động 1 tốc độ tối giản, ít bảo dưỡng",
      phanh: "Phanh đĩa thủy lực trước sau phản ứng tức thì",
      vanh_lop: "Lốp đô thị 20x4.0 inch êm ái qua gờ giảm tốc",
      doi_tuong: "Nhân viên văn phòng, bạn trẻ thích thiết kế hiện đại",
    },
    alt_text: "Xe đạp trợ lực điện VinFast DrgnFly Urban màu xanh lá nhám",
  },
  {
    id: 26,
    type_id: 6,
    name: "Engwe Engine X Pro",
    brand: "Engwe",
    rate: 50000,
    description: "Xe đạp trợ lực điện gấp gọn lốp béo đa địa hình của Engwe. Dễ dàng gập khung bỏ cốp ô tô, phuộc giảm chấn êm ái và khả năng leo dốc cầu vượt nhẹ tênh.",
    specifications: {
      dong_co: "Động cơ không chổi than 250W chuẩn EU, 5 mức trợ lực",
      pin: "Pin âm sườn 48V 13Ah chống nước IPX5, đi được 80km",
      truyen_dong: "Shimano Tourney 7 tốc độ linh hoạt",
      phanh: "Phanh đĩa cơ 160mm trước sau",
      vanh_lop: "Bánh 20x4.0 inch bám đường tốt ngay cả khi trời mưa",
      tien_ich: "Gấp gọn trong 15 giây, màn hình LCD hiển thị tốc độ & pin",
    },
    alt_text: "Xe đạp trợ lực điện gấp gọn Engwe Engine X Pro màu xám than",
  },
  {
    id: 27,
    type_id: 6,
    name: "ADO A20 Air Carbon",
    brand: "ADO",
    rate: 55000,
    description: "Mẫu E-Bike siêu nhẹ truyền động dây đai carbon sạch sẽ không dính dầu mỡ. Cảm biến mô-men xoắn hai chiều cho cảm giác đạp tự nhiên như xe thể thao cao cấp.",
    specifications: {
      dong_co: "Động cơ hub sau 250W siêu êm kết hợp cảm biến mô-men xoắn",
      pin: "Pin cọc yên Samsung 36V 9.6Ah, trợ lực tới 85km",
      truyen_dong: "Dây đai carbon không gỉ, vận hành yên tĩnh 30.000 km",
      phanh: "Phanh đĩa thủy lực trước sau chính xác",
      trong_luong: "Siêu nhẹ chỉ 16.5kg dễ xách lên cầu thang",
      tien_ich: "Màn hình IPS chống chói nắng Sài Gòn",
    },
    alt_text: "Xe đạp trợ lực điện ADO A20 Air Carbon màu trắng ngọc trai",
  },
  {
    id: 28,
    type_id: 6,
    name: "Specialized Turbo Vado SL 4.0",
    brand: "Specialized",
    rate: 75000,
    description: "Dòng xe trợ lực điện thể thao nhẹ nhất phân khúc từ Specialized. Trọng lượng chỉ 15kg giúp bạn đạp linh hoạt qua các tuyến phố đông đúc mà vẫn đạt tốc độ trợ lực ấn tượng.",
    specifications: {
      dong_co: "Specialized SL 1.1 siêu nhẹ 240W nhân đôi lực đạp",
      pin: "Pin âm khung 320Wh cho quãng đường lên tới 110km",
      truyen_dong: "SRAM NX 11 tốc độ mượt mà",
      phanh: "Phanh đĩa thủy lực Tektro HD-R290",
      vanh_lop: "700x38c Nimbus II Sport Reflect viền phản quang an toàn",
      doi_tuong: "Người yêu thể thao, đạp tập luyện buổi sáng tốc độ cao",
    },
    alt_text: "Xe đạp trợ lực điện thể thao Specialized Turbo Vado SL xanh navy",
  },
  {
    id: 29,
    type_id: 6,
    name: "Cannondale Adventure Neo 4",
    brand: "Cannondale",
    rate: 65000,
    description: "Xe đạp trợ lực điện dáng cổ điển sườn thấp kết hợp giỏ mây và yên da êm ái. Tư thế ngồi thẳng lưng thư giãn, lý tưởng cho những buổi dạo phố cuối tuần qua Thảo Cầm Viên và Quận 1.",
    specifications: {
      dong_co: "Bosch Active Line 250W vận hành cực êm",
      pin: "Bosch PowerTube 400Wh tích hợp gọn trong khung",
      truyen_dong: "MicroSHIFT 9 tốc độ dễ điều khiển",
      phanh: "Phanh đĩa thủy lực Shimano MT200",
      tien_ich: "Sẵn giỏ trước, baga sau, chắn bùn và chân chống",
      doi_tuong: "Phái nữ, gia đình, du khách dạo phố chụp ảnh",
    },
    alt_text: "Xe đạp trợ lực điện Cannondale Adventure Neo màu kem cát",
  },
  {
    id: 30,
    type_id: 6,
    name: "Fiido D11 Compact E-Bike",
    brand: "Fiido",
    rate: 45000,
    description: "Xe đạp trợ lực điện mini đô thị với thiết kế khung nhôm uốn cong đoạt giải thưởng công nghiệp. Bánh 16–20 inch gọn gàng, bán kính quay đầu nhỏ rất hợp đường hẻm và phố đi bộ.",
    specifications: {
      dong_co: "Động cơ hub 250W tiết kiệm năng lượng",
      pin: "Pin tích hợp trong cọc yên 36V 11.6Ah, quãng đường 70km",
      truyen_dong: "Shimano 7 tốc độ chuyển số nhẹ",
      phanh: "Phanh đĩa cơ trước sau",
      trong_luong: "17.5kg kèm cơ cấu gập gọn nhanh",
      doi_tuong: "Sinh viên, người đi làm kết hợp Metro và xe buýt",
    },
    alt_text: "Xe đạp trợ lực điện Fiido D11 màu bạc nhôm xước",
  },
  {
    id: 31,
    type_id: 6,
    name: "Merida eSpresso 300 SE",
    brand: "Merida",
    rate: 65000,
    description: "Xe đạp trợ lực điện đường dài Touring trang bị phuộc nhún trước và baga chở đồ chịu tải 25kg. Vững chãi cho hành trình xuyên quận từ Bến Bạch Đằng tới Phú Mỹ Hưng.",
    specifications: {
      dong_co: "Shimano Steps E5000 40Nm nhẹ và bền bỉ",
      pin: "Shimano 504Wh đi xa lên tới 100km mỗi lần sạc",
      truyen_dong: "Shimano Altus 9 tốc độ",
      phanh: "Phanh đĩa thủy lực Shimano MT200 180mm",
      phuoc: "SR Suntour NEX E25 giảm xóc khóa hành trình",
      tien_ich: "Đầy đủ đèn trước sau nối pin trung tâm, khóa càng sau",
    },
    alt_text: "Xe đạp trợ lực điện Merida eSpresso màu xanh rừng đậm",
  },
  {
    id: 32,
    type_id: 6,
    name: "Cube Nuroad Hybrid C:62",
    brand: "Cube",
    rate: 70000,
    description: "Xe đạp trợ lực điện ghi đông cong phong cách Gravel tốc độ cao. Kết hợp trọng lượng nhẹ của xe đua với mô-tơ Bosch SX giấu kín tinh tế cho những cung đường ven sông lộng gió.",
    specifications: {
      dong_co: "Bosch Performance Line SX 55Nm siêu gọn nhẹ",
      pin: "Bosch CompactTube 400Wh ẩn hoàn toàn trong ống khung",
      truyen_dong: "Shimano GRX 11 tốc độ chuyên dụng Gravel",
      phanh: "Phanh đĩa thủy lực Shimano GRX",
      vanh_lop: "Schwalbe G-One Allround 700x40c bám cả đường nhựa lẫn sỏi",
      doi_tuong: "Người chơi xe đường trường muốn thêm lực đẩy vượt gió",
    },
    alt_text: "Xe đạp trợ lực điện Gravel Cube Nuroad màu cam đồng",
  },
  {
    id: 33,
    type_id: 6,
    name: "HIMO C26 Commuter",
    brand: "Xiaomi HIMO",
    rate: 40000,
    description: "Mẫu xe đạp trợ lực điện phổ thông được ưa chuộng nhờ mức giá dễ tiếp cận, pin bền bỉ và khung sườn 26 inch đầm chắc. Trang bị lốp Kenda bền và đồng hồ LED chống nước.",
    specifications: {
      dong_co: "Động cơ hub 250W vận hành êm và ổn định",
      pin: "Pin 48V 10Ah gồm 52 cell 18650, trợ lực tới 75km",
      truyen_dong: "Shimano 7 tốc độ",
      phanh: "Phanh đĩa cơ trước sau tản nhiệt tốt",
      vanh_lop: "Kenda 26x2.125 inch êm ái",
      doi_tuong: "Mọi đối tượng thuê đi dạo, đi chợ hoặc đi làm tiết kiệm",
    },
    alt_text: "Xe đạp trợ lực điện HIMO C26 màu xám xanh",
  },
];

for (const m of realModels) {
  await db.bikeModel.upsert({
    where: { id: m.id },
    update: {
      type_id: m.type_id,
      name: m.name,
      brand: m.brand,
      description: m.description,
      specifications: JSON.stringify(m.specifications),
    },
    create: {
      id: m.id,
      type_id: m.type_id,
      name: m.name,
      brand: m.brand,
      description: m.description,
      specifications: JSON.stringify(m.specifications),
    },
  });

  await db.bikeImage.upsert({
    where: { bike_model_id_sort_order: { bike_model_id: m.id, sort_order: 0 } },
    update: {
      path: `media/bike-${m.id}.webp`,
      alt_text: m.alt_text,
    },
    create: {
      bike_model_id: m.id,
      path: `media/bike-${m.id}.webp`,
      alt_text: m.alt_text,
      sort_order: 0,
    },
  });

  // Distribute multiple active bikes across distinct stations:
  // - Keep original IDs (1..48) for j = 0,1 so existing rentals stay intact
  // - Add new bikes at IDs (100 + m.id * 10 + j) for j >= 2
  // - Electric assist models (type_id === 6): 6 bikes across all 6 stations (18 bikes)
  // - Self-propelled models (type_id !== 6): 4 bikes across 4 distinct stations (84 bikes)
  // Total = 102 physical bikes (+54 new bikes, keeping 1 bike per model+station)
  const bikesPerModel = m.type_id === 6 ? 6 : 4;
  for (let j = 0; j < bikesPerModel; j++) {
    const bikeId = j < 2 ? (m.id - 1) * 2 + j + 1 : 100 + m.id * 10 + j;
    const stationId = ((m.id + j - 1) % 6) + 1;
    const code = `BIKE-${String(bikeId).padStart(3, "0")}`;
    await db.bike.upsert({
      where: { id: bikeId },
      update: {
        code,
        bike_model_id: m.id,
        station_id: stationId,
        price_per_hour: m.rate,
        status: "ACTIVE",
      },
      create: {
        id: bikeId,
        code,
        bike_model_id: m.id,
        station_id: stationId,
        price_per_hour: m.rate,
        status: "ACTIVE",
      },
    });
  }
}

// 3 REAL DEMO USERS
const password_hash = await bcrypt.hash("Demo12345!", 12);
const demoUsers = [
  {
    id: 1,
    email: "demo1@bike.example",
    full_name: "Nguyễn Hoàng Long",
    phone: "0903123456",
  },
  {
    id: 2,
    email: "demo2@bike.example",
    full_name: "Trần Phương Thảo",
    phone: "0918654321",
  },
  {
    id: 3,
    email: "demo3@bike.example",
    full_name: "Lê Quang Hưng",
    phone: "0987998877",
  },
];

for (const u of demoUsers) {
  await db.user.upsert({
    where: { email: u.email },
    update: {
      full_name: u.full_name,
      phone: u.phone,
    },
    create: {
      id: u.id,
      email: u.email,
      full_name: u.full_name,
      phone: u.phone,
      password_hash,
    },
  });

  await db.favorite.upsert({
    where: { user_id_bike_model_id: { user_id: u.id, bike_model_id: u.id } },
    update: {},
    create: { user_id: u.id, bike_model_id: u.id },
  });
}

// 1 DEDICATED ADMIN ACCOUNT
const adminPasswordHash = await bcrypt.hash("Admin12345!", 12);
await db.user.upsert({
  where: { email: "admin@bike.example" },
  update: {
    full_name: "Quản trị viên Bike Rental",
    phone: "0900000001",
    role: "ADMIN",
    password_hash: adminPasswordHash,
  },
  create: {
    email: "admin@bike.example",
    full_name: "Quản trị viên Bike Rental",
    phone: "0900000001",
    role: "ADMIN",
    password_hash: adminPasswordHash,
  },
});

// STABLE RENTALS FOR DEMO PURPOSES
const now = Date.now(),
  hour = 3600000;
for (let i = 1; i <= 4; i++) {
  const status = ["BOOKED", "ONGOING", "COMPLETED", "CANCELLED"][i - 1];
  const bike = await db.bike.findFirstOrThrow({
    where: { bike_model_id: i },
    orderBy: { id: "asc" },
  });
  const start = new Date(
    now + (i === 1 ? 5 * 60000 : i === 2 ? -30 * 60000 : -24 * hour),
  );
  const end = new Date(+start + 2 * hour);
  await db.rental.upsert({
    where: { id: i },
    update: {
      user_id: 1,
      bike_id: bike.id,
      pickup_station_id: bike.station_id,
      return_station_id: i === 3 ? bike.station_id : null,
      planned_start_at: start,
      planned_end_at: end,
      actual_start_at: i === 2 || i === 3 ? start : null,
      actual_end_at: i === 3 ? end : null,
      hourly_rate: bike.price_per_hour,
      estimated_total: 2 * bike.price_per_hour,
      final_total: i === 3 ? 2 * bike.price_per_hour : null,
      status,
      payment_status: i === 3 ? "SIMULATED_PAID" : "SIMULATED_PENDING",
    },
    create: {
      id: i,
      user_id: 1,
      bike_id: bike.id,
      pickup_station_id: bike.station_id,
      return_station_id: i === 3 ? bike.station_id : null,
      planned_start_at: start,
      planned_end_at: end,
      actual_start_at: i === 2 || i === 3 ? start : null,
      actual_end_at: i === 3 ? end : null,
      hourly_rate: bike.price_per_hour,
      estimated_total: 2 * bike.price_per_hour,
      final_total: i === 3 ? 2 * bike.price_per_hour : null,
      status,
      payment_status: i === 3 ? "SIMULATED_PAID" : "SIMULATED_PENDING",
    },
  });
}

// COUPONS MATCHING PROMOTION CARDS
const coupons = [
  {
    code: "XANH20",
    title: "Giảm 20% chuyến đầu",
    description: "Áp dụng cho mọi dòng xe, giảm tối đa 50.000 đ.",
    kind: "PERCENT",
    value: 20,
    max_discount: 50000,
    min_subtotal: 0,
    min_hours: 1,
    electric_only: false,
    active: true,
  },
  {
    code: "WEEKEND4H",
    title: "Ưu đãi thuê 3 giờ trở lên",
    description: "Giảm 25% tối đa 60.000 đ cho chuyến từ 3 giờ.",
    kind: "PERCENT",
    value: 25,
    max_discount: 60000,
    min_subtotal: 0,
    min_hours: 3,
    electric_only: false,
    active: true,
  },
  {
    code: "STUDENT30",
    title: "Ưu đãi học sinh · sinh viên",
    description: "Giảm trực tiếp 15.000 đ cho đơn từ 30.000 đ.",
    kind: "FIXED",
    value: 15000,
    max_discount: 15000,
    min_subtotal: 30000,
    min_hours: 1,
    electric_only: false,
    active: true,
  },
  {
    code: "EBIKE15",
    title: "Giảm 15% dòng xe trợ lực điện",
    description: "Áp dụng riêng cho xe trợ lực điện, giảm tối đa 40.000 đ.",
    kind: "PERCENT",
    value: 15,
    max_discount: 40000,
    min_subtotal: 0,
    min_hours: 1,
    electric_only: true,
    active: true,
  },
];

for (const c of coupons) {
  await db.coupon.upsert({
    where: { code: c.code },
    update: c,
    create: c,
  });
}

const demoReviewSeeds = [
  { rentalId: 3, modelId: 2, rating: 5, content: "Xe chạy êm, khóa QR mở nhanh ngay tại trạm Bến Bạch Đằng." },
  { rentalId: 5, modelId: 1, rating: 5, content: "Xe thành phố có giỏ rất tiện dạo quanh phố đi bộ Nguyễn Huệ." },
  { rentalId: 6, modelId: 16, rating: 5, content: "Xe trợ lực điện Giant Entour đạp cực nhẹ, pin khỏe đi cả ngày." },
  { rentalId: 7, modelId: 17, rating: 4, content: "Xe êm, khung thấp dễ lên xuống, phù hợp đi dạo Thảo Cầm Viên." },
  { rentalId: 8, modelId: 25, rating: 5, content: "VinFast DrgnFly thiết kế đẹp, tăng tốc mượt mà qua cầu Ba Son." },
  { rentalId: 9, modelId: 33, rating: 4, content: "HIMO C26 giá hợp lý, pin chạy thoải mái tuyến Quận 1 - Quận 7." },
  { rentalId: 10, modelId: 6, rating: 4, content: "Xe địa hình giảm xóc tốt, đi công viên Gia Định rất đầm." },
];

for (const rev of demoReviewSeeds) {
  const bike = await db.bike.findFirst({
    where: { bike_model_id: rev.modelId },
    orderBy: { id: "asc" },
  });
  if (!bike) continue;
  const start = new Date(now - (24 + rev.rentalId) * hour);
  const end = new Date(+start + 2 * hour);
  await db.rental.upsert({
    where: { id: rev.rentalId },
    update: {},
    create: {
      id: rev.rentalId,
      user_id: 1,
      bike_id: bike.id,
      pickup_station_id: bike.station_id,
      return_station_id: bike.station_id,
      planned_start_at: start,
      planned_end_at: end,
      actual_start_at: start,
      actual_end_at: end,
      hourly_rate: bike.price_per_hour,
      estimated_total: 2 * bike.price_per_hour,
      final_total: 2 * bike.price_per_hour,
      status: "COMPLETED",
      payment_status: "SIMULATED_PAID",
    },
  });
  await db.review.upsert({
    where: { rental_id: rev.rentalId },
    update: {},
    create: {
      rental_id: rev.rentalId,
      user_id: 1,
      bike_model_id: rev.modelId,
      rating: rev.rating,
      content: rev.content,
    },
  });
}

console.log({
  users: await db.user.count(),
  stations: await db.station.count(),
  types: await db.bikeType.count(),
  models: await db.bikeModel.count(),
  bikes: await db.bike.count(),
  images: await db.bikeImage.count(),
  rentals: await db.rental.count(),
  coupons: await db.coupon.count(),
  reviews: await db.review.count(),
});
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  await seedDatabase();
  await db.$disconnect();
}
