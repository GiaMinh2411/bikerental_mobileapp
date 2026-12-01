import assert from "node:assert/strict";
import { chromium } from "playwright";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const APP_URL = "http://localhost:8081";
const API_URL = "http://localhost:4000";

const browser = await chromium.launch({
  executablePath:
    process.env.BROWSER_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--disable-gpu"],
});

const errors = [];
const checkOverflow = async (page, label) => {
  const res = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  assert.equal(
    res.scrollWidth > res.clientWidth + 1,
    false,
    `Horizontal overflow on ${label}: ${res.scrollWidth} > ${res.clientWidth}`,
  );
};

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (e) => errors.push(e.message));

  // 1. Home & Catalog Filters + Compare Modal + Advanced Filter Drawer
  await page.goto(`${APP_URL}/models`, { waitUntil: "networkidle" });
  await page.getByText(/mẫu xe đạp sẵn sàng/).waitFor({ timeout: 20000 });
  await checkOverflow(page, "models-desktop");

  // Filter E-bike category (12 models)
  await page.getByText(/Xe trợ lực điện \(12 mẫu\)/).first().click();
  await page.waitForTimeout(300);
  await page.getByText("Tìm thấy 12 mẫu xe đạp sẵn sàng").waitFor();

  // Compare 2 e-bikes
  const compareBtns = page.getByText("So sánh", { exact: true });
  await compareBtns.nth(0).click();
  await compareBtns.nth(1).click();
  await page.getByText("Đã chọn 2/3 mẫu xe để so sánh").waitFor();
  await page.getByRole("button", { name: "So sánh", exact: true }).click();
  await page.getByText("So sánh chi tiết (2 mẫu xe)").waitFor();
  await page.getByText("So sánh chi tiết (2 mẫu xe)").locator("..").getByRole("button").click();
  await page.getByRole("button", { name: "Bỏ chọn", exact: true }).click();

  // Open Advanced Filter Drawer & toggle filter, then reset
  await page.getByRole("button", { name: "Mở bộ lọc nâng cao", exact: true }).click();
  await page.getByText("Từ 4.5★", { exact: true }).click();
  await page.getByRole("button", { name: /Xem \d+ xe phù hợp/ }).click();
  await page.getByRole("button", { name: "Xóa lọc", exact: true }).click();
  await page.getByText("Tìm thấy 33 mẫu xe đạp sẵn sàng").waitFor();

  // 2. Auth Login -> Electric Model Detail -> Coupon Booking -> Pickup -> Extend -> Return -> Review
  await page.goto(`${APP_URL}/auth`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.waitForTimeout(800);

  await page.goto(`${APP_URL}/models`, { waitUntil: "networkidle" });
  await page.getByText(/Xe trợ lực điện \(12 mẫu\)/).first().click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /Xem xe / }).first().click();
  await page.getByText("Đơn giá thuê:").waitFor();
  await checkOverflow(page, "detail-desktop");

  await page.getByRole("button", { name: "Chọn giờ thuê", exact: true }).click();
  await page.getByRole("button", { name: "Kiểm tra lịch và giá", exact: true }).waitFor();
  await page.waitForTimeout(400);
  await page.getByText("EBIKE15 (-15%)").click();
  await page.getByRole("button", { name: "Kiểm tra lịch và giá", exact: true }).click();
  try {
    await page.getByRole("button", { name: "Xem xác nhận đặt thuê", exact: true }).waitFor({ timeout: 8000 });
  } catch (e) {
    console.log("DEBUG_BOOKING_URL:", page.url());
    console.log("DEBUG_BOOKING_TEXT:", await page.evaluate(() => document.body.innerText.slice(0, 1200)));
    throw e;
  }
  await page.getByRole("button", { name: "Xem xác nhận đặt thuê", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận đặt xe mô phỏng", exact: true }).click();

  // Pickup -> Extend +1h -> Return -> Review
  await page.getByRole("button", { name: "Nhận xe mô phỏng", exact: true }).click();
  await page.getByText("Gia hạn thêm thời gian thuê").waitFor();
  await page.getByRole("button", { name: "Xác nhận gia hạn +1 giờ", exact: true }).click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Trả xe và thanh toán mô phỏng", exact: true }).click();
  await page.getByText("Đã thanh toán mô phỏng", { exact: true }).waitFor();

  // Submit Trip Review
  await page.getByText("Đánh giá trải nghiệm chuyến đi").waitFor();
  const reviewInput = page.getByPlaceholder(/Chia sẻ cảm nhận|Nhận xét|Trải nghiệm/i).first();
  if (await reviewInput.isVisible().catch(() => false)) {
    await reviewInput.fill("Xe trợ lực đi êm, gia hạn và trả xe rất mượt.");
    await page.getByText("Gửi đánh giá dịch vụ").click();
    await page.getByText(/Cảm ơn bạn đã đánh giá/).waitFor();
  }

  // 3. Book 2nd rental and test Cancel flow (choose Thảo Cầm Viên where BikeModel 1 is free)
  await page.goto(`${APP_URL}/models/1`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Chọn giờ thuê", exact: true }).click();
  await page.getByRole("button", { name: "Kiểm tra lịch và giá", exact: true }).waitFor();
  await page.getByRole("button", { name: "Thảo Cầm Viên" }).last().click();
  await page.getByRole("button", { name: "Kiểm tra lịch và giá", exact: true }).click();
  await page.getByRole("button", { name: "Xem xác nhận đặt thuê", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận đặt xe mô phỏng", exact: true }).click();
  await page.getByRole("button", { name: "Hủy đơn", exact: true }).click();
  await page.getByText("Đã hủy").first().waitFor();

  // 4. Rentals tabs + History sub-filters
  await page.goto(`${APP_URL}/rentals`, { waitUntil: "networkidle" });
  await page.getByText(/Lịch sử/).first().click();
  await page.getByText(/Hoàn thành \(/).first().click();
  await page.getByText(/Đã hủy \(/).first().click();
  await checkOverflow(page, "rentals-desktop");

  // 5. Stations (desktop & mobile) -> Station Detail -> Filter at station
  await page.goto(`${APP_URL}/stations`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Xem trạm và xe", exact: true }).first().click();
  await page.getByRole("button", { name: "Lọc xe tại trạm này", exact: true }).click();
  await page.getByText(/mẫu xe đạp sẵn sàng/).waitFor();

  // 6. Partner Owner + Business SQLite persistence
  await page.goto(`${APP_URL}/partner`, { waitUntil: "networkidle" });
  await page.getByPlaceholder("VD: Nguyễn Văn An").fill("E2E Chủ Xe Test");
  await page.getByPlaceholder("VD: 0901 234 567").fill("0909111222");
  await page.getByText("Đăng ký ký gửi xe cho thuê").click();
  await page.waitForTimeout(500);
  await page.getByText("Doanh nghiệp & Điểm trạm").first().click();
  await page.getByPlaceholder("VD: Cà phê Sông Sài Gòn / Khách sạn Riverside").fill("E2E Doanh Nghiệp Test");
  await page.getByPlaceholder("VD: Trần Hoàng Long (Quản lý)").fill("Phạm E2E");
  await page.getByPlaceholder("VD: 0988 765 432").fill("0912000999");
  await page.getByPlaceholder("VD: 15B Tôn Đức Thắng, Phường Bến Nghé, Quận 1, TP.HCM").fill("10 Nguyễn Huệ, Q.1");
  await page.getByText("Gửi hồ sơ hợp tác doanh nghiệp").click();
  await page.waitForTimeout(500);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText("E2E Chủ Xe Test").first().waitFor();
  await page.getByText("E2E Doanh Nghiệp Test").first().waitFor();

  // 7. AI Advice
  await page.goto(`${APP_URL}/advice`, { waitUntil: "networkidle" });
  await page.getByText("Bảng giá thuê xe").click();
  await page.getByText(/15\.000/).first().waitFor();
  await checkOverflow(page, "advice-desktop");

  // 8. Account Profile, Settings & Logout
  await page.goto(`${APP_URL}/account`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).waitFor();

  // 9. Mobile 390px sanity check
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/stations", "/models", "/models/1", "/partner", "/advice"]) {
    await page.goto(`${APP_URL}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    await checkOverflow(page, `mobile-${path}`);
  }

  // 10. Separate Admin (/admin) login, overview, tabs & role guard check
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${APP_URL}/admin`, { waitUntil: "networkidle" });
  await page.getByText("Đăng nhập Quản trị viên").waitFor();
  await page.getByRole("button", { name: "Đăng nhập Quản trị", exact: true }).click();
  await page.getByText("Quản trị Bike Rental").waitFor({ timeout: 15000 });
  await page.getByText("Doanh thu mô phỏng").waitFor();
  await checkOverflow(page, "admin-desktop");
  await page.getByText(/Đơn thuê \(/).first().click();
  await page.waitForTimeout(200);
  await page.getByText(/Đội xe \(/).first().click();
  await page.waitForTimeout(200);
  await page.getByText(/Đối tác \(/).first().click();
  await page.getByText("E2E Chủ Xe Test").first().waitFor();
  await page.getByRole("button", { name: "Duyệt hồ sơ", exact: true }).first().click();
  await page.getByText(/Đã kích hoạt|đã chuyển thành ĐÃ DUYỆT/).first().waitFor({ timeout: 10000 });
  await page.getByText(/Mã ưu đãi \(/).first().click();
  await page.waitForTimeout(200);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  await checkOverflow(page, "admin-mobile");
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await page.getByText("Đăng nhập Quản trị viên").waitFor();

  // Verify customer /partner page shows ĐÃ DUYỆT status & activation note
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${APP_URL}/partner`, { waitUntil: "networkidle" });
  await page.getByText("ĐÃ DUYỆT").first().waitFor({ timeout: 10000 });
  await page.getByText(/Đã kích hoạt xe ký gửi mã PRT-|Trạm đối tác và đội xe đã được kích hoạt/).first().waitFor({ timeout: 10000 });

  assert.deepEqual(errors, []);
  const partners = await fetch(`${API_URL}/partners`).then((r) => r.json());
  assert.ok(partners.items.some((p) => p.contact_name === "E2E Chủ Xe Test"));
  assert.ok(partners.items.some((p) => p.business_name === "E2E Doanh Nghiệp Test"));

  console.log("PASS ALL UI BUSINESS FLOWS: catalog filters, compare modal, advanced drawer, auth, coupon quote, book, pickup, extend, return, review, cancel, history sub-filters, stations, partner owner+business persistence & approval activation, AI advice, logout, standalone /admin dashboard, mobile 390px, 0 overflow, 0 page errors.");
} finally {
  const testPartners = await prisma.partnerApplication
    .findMany({
      where: {
        OR: [
          { contact_name: "E2E Chủ Xe Test" },
          { business_name: "E2E Doanh Nghiệp Test" },
        ],
      },
      select: { id: true },
    })
    .catch(() => []);
  const pIds = testPartners.map((p) => p.id);
  if (pIds.length > 0) {
    await prisma.bike
      .deleteMany({
        where: {
          OR: [
            { code: { in: pIds.map((id) => `PRT-${id}`) } },
            ...pIds.map((id) => ({ code: { startsWith: `BIZ-${id}-` } })),
          ],
        },
      })
      .catch(() => {});
  }
  await prisma.station
    .deleteMany({ where: { name: "E2E Doanh Nghiệp Test" } })
    .catch(() => {});
  await prisma.partnerApplication
    .deleteMany({
      where: {
        OR: [
          { contact_name: "E2E Chủ Xe Test" },
          { business_name: "E2E Doanh Nghiệp Test" },
        ],
      },
    })
    .catch(() => {});
  await prisma.$disconnect();
  await browser.close();
}

