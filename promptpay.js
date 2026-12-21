/**
 * Thai PromptPay EMVCo QR Payload Generator (100% Client-Side, Free)
 * Supports 10-digit Thai mobile numbers, 13-digit National IDs, and 15-digit e-Wallet IDs.
 */

function crc16ccitt(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function formatTag(id, value) {
  const len = String(value.length).padStart(2, "0");
  return `${id}${len}${value}`;
}

function sanitizeTarget(target) {
  return String(target || "").replace(/[^0-9]/g, "");
}

function generatePromptPayPayload(target, amount) {
  const digits = sanitizeTarget(target);
  if (!digits) return "";

  let targetSubTag = "01";
  let formattedTarget = digits;

  if (digits.length === 10 && digits.startsWith("0")) {
    // Thai mobile number -> 0066 + 9 digits
    targetSubTag = "01";
    formattedTarget = "0066" + digits.slice(1);
  } else if (digits.length === 13) {
    // National ID / Tax ID
    targetSubTag = "02";
    formattedTarget = digits;
  } else if (digits.length === 15) {
    // e-Wallet ID
    targetSubTag = "03";
    formattedTarget = digits;
  } else {
    // Fallback as mobile
    targetSubTag = "01";
    formattedTarget = digits.padStart(13, "0");
  }

  const aid = formatTag("00", "A000000677010111");
  const targetField = formatTag(targetSubTag, formattedTarget);
  const merchantAccountInfo = formatTag("29", aid + targetField);

  const hasAmount = typeof amount === "number" && !Number.isNaN(amount) && amount > 0;

  let payload = "";
  payload += formatTag("00", "01"); // Payload Format Indicator
  payload += formatTag("01", hasAmount ? "12" : "11"); // Dynamic (12) or Static (11)
  payload += merchantAccountInfo;
  payload += formatTag("53", "764"); // THB currency
  if (hasAmount) {
    payload += formatTag("54", amount.toFixed(2));
  }
  payload += formatTag("58", "TH"); // Country Code
  payload += "6304"; // CRC tag & length

  const checksum = crc16ccitt(payload);
  return payload + checksum;
}

window.PromptPay = {
  generatePayload: generatePromptPayPayload,
  sanitizeTarget,
};
