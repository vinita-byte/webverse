const KEY = 'webverse.cookies'

export function getConsent(): 'accepted' | 'declined' | null {
  const v = localStorage.getItem(KEY)
  return v === 'accepted' || v === 'declined' ? v : null
}

// Accept and Decline share one style on purpose: neither is pushed.
export function CookieNotice({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  const choose = (value: 'accepted' | 'declined') => {
    localStorage.setItem(KEY, value)
    onClose()
  }
  return (
    <div role="dialog" aria-label="Cookie choice" className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md border border-[var(--line)] bg-[var(--ink)] p-5 text-sm">
      <p className="text-[var(--ink-soft)]">
        Webverse stores your design in this browser so it is there when you return. Nothing else is set, and nothing loads that you have not chosen.
      </p>
      <div className="mt-4 flex gap-6">
        <button type="button" onClick={() => choose('accepted')} className="border-b border-[var(--text)] pb-0.5">Accept</button>
        <button type="button" onClick={() => choose('declined')} className="border-b border-[var(--text)] pb-0.5">Decline</button>
      </div>
    </div>
  )
}
