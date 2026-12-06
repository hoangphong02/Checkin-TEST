/**
 * Loại bỏ dấu tiếng Việt để phục vụ tìm kiếm và so sánh chuỗi không dấu
 */
export function removeVietnameseTones(str: string): string {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/\u02C6|\u0306|\u031B/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Utility sao chép văn bản vào bộ nhớ tạm (Clipboard)
 * Hỗ trợ cả môi trường HTTPS an toàn và HTTP LAN/IP nội bộ (Fallback execCommand)
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  // 1. Thử dùng Clipboard API chuẩn nếu ở ngữ cảnh bảo mật (HTTPS hoặc localhost)
  if (window.isSecureContext && navigator?.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Tiếp tục xuống fallback bên dưới nếu bị chặn quyền
    }
  }

  // 2. Fallback cho môi trường HTTP IP LAN (như http://192.168.x.x:5173) và bên trong modal
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    el.style.top = '-9999px';
    const target =
      (document.activeElement?.closest('[role="dialog"]') as HTMLElement) ||
      document.body;
    target.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    target.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Trích xuất local_part từ chuỗi email (ví dụ: "admin@example.com" -> "admin")
 */
export function toLocalPart(email: string): string {
  if (!email) return '';
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf('@');
  return atIndex !== -1 ? trimmed.slice(0, atIndex) : trimmed;
}

/**
 * Định dạng chuỗi email đầy đủ kèm tên miền (ví dụ: "sales" -> "sales@example.com")
 */
export function toFullEmail(email: string, domain: string): string {
  if (!email) return '';
  const trimmed = email.trim();
  if (!trimmed) return '';
  return trimmed.includes('@') ? trimmed : `${trimmed}@${domain}`;
}

/**
 * Utility tạo mật khẩu ngẫu nhiên an toàn (Cryptographically Secure)
 * Đảm bảo chứa đủ chữ hoa, chữ thường, số và ký tự đặc biệt,
 * loại trừ các ký tự dễ gây nhầm lẫn thị giác (O/0, l/1/I) để người dùng dễ đọc.
 */
export function generateSecurePassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#%*-_=+!';
  const all = upper + lower + digits + symbols;

  const getRandomValues = (
    arr: Uint32Array<ArrayBuffer>,
  ): Uint32Array<ArrayBuffer> => {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(arr);
      return arr;
    }
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 4294967296);
    }
    return arr;
  };

  const getRandomChar = (charset: string): string => {
    const buf = new Uint32Array(1);
    getRandomValues(buf);
    return charset[buf[0] % charset.length];
  };

  // Đảm bảo mật khẩu luôn có ít nhất 1 chữ hoa, 1 chữ thường, 1 số, 1 ký tự đặc biệt
  const chars: string[] = [
    getRandomChar(upper),
    getRandomChar(lower),
    getRandomChar(digits),
    getRandomChar(symbols),
  ];

  for (let i = chars.length; i < length; i++) {
    chars.push(getRandomChar(all));
  }

  // Xáo trộn Fisher-Yates bằng entropy ngẫu nhiên
  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1);
    getRandomValues(buf);
    const j = buf[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

/**
 * Lấy chữ cái viết tắt đại diện cho tên người dùng (VD: "Nguyen Van A" -> "NA", "Admin" -> "AD")
 */
export function getInitials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}
