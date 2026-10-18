// lib/persian.js
// تبدیل اعداد فارسی و عربی به انگلیسی + حذف کاراکترهای اضافی

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/**
 * تبدیل اعداد فارسی و عربی به انگلیسی
 * مثال: "۰۹۱۲۳۴۵۶۷۹۹" → "09123456799"
 */
export function toEnglishDigits(str) {
  if (!str) return "";
  let result = String(str);

  PERSIAN_DIGITS.forEach((digit, i) => {
    result = result.replace(new RegExp(digit, "g"), String(i));
  });
  ARABIC_DIGITS.forEach((digit, i) => {
    result = result.replace(new RegExp(digit, "g"), String(i));
  });

  return result;
}

/**
 * نرمال‌سازی شماره تلفن ایران
 * - تبدیل اعداد فارسی به انگلیسی
 * - حذف فاصله و خط تیره
 * - حذف کد کشور (+98)
 * - اضافه کردن ۰ اگر با 9 شروع شود
 */
export function normalizePhone(phone) {
  if (!phone) return "";

  let cleaned = toEnglishDigits(phone);
  cleaned = cleaned.replace(/[\s\-\(\)]/g, ""); // حذف فاصله، خط تیره، پرانتز

  // حذف +98 یا 98 از ابتدا
  if (cleaned.startsWith("+98")) {
    cleaned = "0" + cleaned.substring(3);
  } else if (cleaned.startsWith("98") && cleaned.length === 12) {
    cleaned = "0" + cleaned.substring(2);
  }

  // اگر با 9 شروع شد و 10 رقم است، 0 اضافه کن
  if (cleaned.startsWith("9") && cleaned.length === 10) {
    cleaned = "0" + cleaned;
  }

  return cleaned;
}

/**
 * اعتبارسنجی شماره تلفن ایران (11 رقم با 09)
 */
export function isValidIranianPhone(phone) {
  const normalized = normalizePhone(phone);
  return /^09[0-9]{9}$/.test(normalized);
}