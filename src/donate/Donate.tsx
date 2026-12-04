// Nút Ủng hộ tác giả (hình ly cà phê, rê chuột mới hiện chữ) và bảng mã QR chuyển khoản mở ra khi bấm. Máy tính: nút ở
// đầu trang. Màn hẹp hơn 900px: nút nằm cuối trang, cạnh Góp ý (đầu trang hết chỗ). Đang cầm điện thoại thì không tự quét
// màn hình mình được, nên có nút lưu ảnh mã (rồi chọn ảnh trong app ngân hàng) và nút chép số tài khoản.
import { useEffect, useRef, useState } from 'react'
import info from './donate.json'
import qrUrl from './qr.png'
import './donate.css'

const openers = new Set<() => void>()

function openDonate(): void {
  for (const open of openers) open()
}

function Cup() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 9.5h12v4.8a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" />
      <path d="M16.5 11h1.3a2.4 2.4 0 0 1 0 4.8h-1.6" />
      <path d="M8.3 3.6c-.6.9.6 1.6 0 2.6M12.3 3.6c-.6.9.6 1.6 0 2.6" />
    </svg>
  )
}

export function DonateButton({ place }: { place: 'top' | 'foot' }) {
  return (
    <button
      type="button"
      className={`icon-btn donate-btn donate-btn--${place}`}
      onClick={openDonate}
      aria-haspopup="dialog"
      aria-label="Ủng hộ tác giả"
      data-tip="Ủng hộ tác giả"
    >
      <Cup />
    </button>
  )
}

export function DonateSheet() {
  const dialog = useRef<HTMLDialogElement>(null)
  const pressedBackdrop = useRef(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const open = () => {
      const box = dialog.current
      if (box && !box.open) box.showModal()
    }
    openers.add(open)
    return () => {
      openers.delete(open)
    }
  }, [])

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])

  function close() {
    dialog.current?.close()
  }

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(info.account)
      setCopied(true)
    } catch {
      // Trình duyệt không cho chép: số vẫn hiện trên bảng, chạm giữ để chép tay.
    }
  }

  return (
    // Chạm ra vùng tối bên ngoài bảng cũng là đóng.
    <dialog
      ref={dialog}
      className="sound-sheet donate-sheet"
      aria-labelledby="donate-title"
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) close()
      }}
    >
      <header className="sound-sheet__head">
        <div className="sound-sheet__heading">
          <h2 className="sound-sheet__title" id="donate-title">
            Ủng hộ tác giả
          </h2>
          <p className="sound-sheet__hint">Thấy web vui thì mời Tài ly cà phê nhé.</p>
        </div>
        <button type="button" className="sound-sheet__close" onClick={close} aria-label="Đóng">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6.5 6.5 11 11m0-11-11 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <div className="donate">
        <img className="donate__qr" src={qrUrl} width={430} height={430} alt={`Mã QR chuyển khoản ${info.bankName} cho ${info.accountName}`} />
        <p className="donate__scan">Quét bằng app ngân hàng, MoMo hay ZaloPay</p>
        <dl className="donate__info">
          <div>
            <dt>Ngân hàng</dt>
            <dd>{info.bankName}</dd>
          </div>
          <div>
            <dt>Chủ tài khoản</dt>
            <dd>{info.accountName}</dd>
          </div>
          <div>
            <dt>Số tài khoản</dt>
            <dd className="donate__account">{info.account}</dd>
          </div>
        </dl>
        <div className="donate__actions">
          <button type="button" className="btn donate__action" onClick={copyAccount}>
            {copied ? 'Đã chép' : 'Chép số TK'}
          </button>
          {/* Điện thoại: lưu ảnh mã về máy, rồi trong app ngân hàng chọn Quét mã > chọn ảnh */}
          <a className="btn btn--primary donate__action" href={qrUrl} download="ung-ho-co-vua.png">
            Lưu ảnh QR
          </a>
        </div>
      </div>
    </dialog>
  )
}
