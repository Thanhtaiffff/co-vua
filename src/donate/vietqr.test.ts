import { describe, expect, it } from 'vitest'
import info from './donate.json'
import { crc16, isValidPayload, vietQrPayload } from './vietqr'

describe('VietQR', () => {
  it('tính CRC16 đúng chuẩn (chuỗi thử chuẩn 123456789 = 29B1)', () => {
    expect(crc16('123456789')).toBe('29B1')
  })

  it('nhận ra mã thật do app Vietcombank tạo', () => {
    expect(isValidPayload('00020101021138630010A000000727013300069704360119QRGD0001050233095010208QRIBFTTA53037045802VN63040617')).toBe(true)
  })

  it('dựng mã đúng cấu trúc cho tài khoản thường', () => {
    const payload = vietQrPayload({ bin: '970436', account: '0123456789' })
    expect(payload).toBe(
      '00020101021138540010A00000072701240006970436011001234567890208QRIBFTTA53037045802VN6304' + payload.slice(-4),
    )
    expect(isValidPayload(payload)).toBe(true)
  })

  it('mã donate của web hợp lệ, có ghi nội dung chuyển khoản', () => {
    const payload = vietQrPayload(info)
    expect(isValidPayload(payload)).toBe(true)
    expect(payload).toContain('62170813Ung ho co vua')
  })

  it('phát hiện mã bị sửa', () => {
    const payload = vietQrPayload(info)
    expect(isValidPayload(payload.replace('970436', '970437'))).toBe(false)
  })
})
