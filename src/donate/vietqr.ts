// Mã VietQR (chuẩn chung của các ngân hàng Việt Nam, theo EMVCo): chuỗi chữ số mà app ngân hàng, MoMo, ZaloPay quét ra
// để biết chuyển tới tài khoản nào. Mỗi mục viết dạng [mã 2 số][độ dài 2 số][nội dung]; cuối chuỗi là mục 63 chứa mã
// kiểm tra CRC16 để app phát hiện mã bị hỏng. File này chỉ dựng chuỗi đó, còn tools/donate/make-qr.mjs vẽ thành hình.

function field(id: string, value: string): string {
  if (value.length > 99) throw new Error(`Mục ${id} dài quá 99 ký tự`)
  return id + String(value.length).padStart(2, '0') + value
}

// CRC16-CCITT (đa thức 0x1021, bắt đầu 0xFFFF), viết bằng 4 chữ hex in hoa, như chuẩn EMVCo yêu cầu.
export function crc16(text: string): string {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export type VietQrInput = {
  bin: string // mã ngân hàng 6 số của NAPAS, ví dụ Vietcombank 970436
  account: string // số tài khoản
  note?: string // nội dung chuyển khoản điền sẵn (không dấu), người chuyển vẫn sửa được
}

// Mã tĩnh (không ghi số tiền): người chuyển tự nhập số tiền.
export function vietQrPayload({ bin, account, note }: VietQrInput): string {
  const beneficiary = field('00', bin) + field('01', account)
  const merchant = field('00', 'A000000727') + field('01', beneficiary) + field('02', 'QRIBFTTA')
  let body = field('00', '01') + field('01', '11') + field('38', merchant) + field('53', '704') + field('58', 'VN')
  if (note) body += field('62', field('08', note))
  body += '6304'
  return body + crc16(body)
}

// Mã còn nguyên vẹn không: mục 63 cuối chuỗi khớp CRC của phần trước nó.
export function isValidPayload(payload: string): boolean {
  return /6304[0-9A-F]{4}$/.test(payload) && crc16(payload.slice(0, -4)) === payload.slice(-4)
}
