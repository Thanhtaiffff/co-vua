// Vẽ mã QR ủng hộ tác giả thành src/donate/qr.png từ thông tin trong src/donate/donate.json.
// Đổi tài khoản nhận tiền: sửa donate.json rồi chạy `node tools/donate/make-qr.mjs` (Node 22.18 trở lên).
// Ảnh PNG đen trắng, viền trắng rộng: vừa hiện trên web, vừa để người dùng điện thoại lưu về rồi chọn trong app ngân hàng.
import { readFileSync } from 'node:fs'
import QRCode from 'qrcode'
import { isValidPayload, vietQrPayload } from '../../src/donate/vietqr.ts'

const root = new URL('../../src/donate/', import.meta.url)
const info = JSON.parse(readFileSync(new URL('donate.json', root), 'utf8'))
const payload = vietQrPayload(info)
if (!isValidPayload(payload)) throw new Error('Mã VietQR hỏng')

await QRCode.toFile(new URL('qr.png', root).pathname, payload, {
  errorCorrectionLevel: 'M',
  margin: 3,
  scale: 10,
  color: { dark: '#000000', light: '#ffffff' },
})
console.log('Đã vẽ src/donate/qr.png:', payload)
