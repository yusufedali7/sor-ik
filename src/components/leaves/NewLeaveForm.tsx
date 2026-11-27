import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LEAVE_TYPE_LABELS, availableDays, validateLeaveRequest } from '../../lib/leave'
import { TODAY } from '../../mocks'
import type { LeaveBalance, LeaveRecord, LeaveType } from '../../types'
import { Button } from '../ui/Button'

const TYPES: LeaveType[] = ['yillik', 'mazeret', 'hastalik', 'ucretsiz']

export function NewLeaveForm({
  balance,
  onSubmit,
  onCancel,
}: {
  balance: LeaveBalance
  onSubmit(r: Pick<LeaveRecord, 'type' | 'startDate' | 'endDate' | 'days' | 'note'>): void
  onCancel(): void
}) {
  const [type, setType] = useState<LeaveType>(balance.annual.entitled > 0 ? 'yillik' : 'mazeret')
  const [startDate, setStart] = useState('')
  const [endDate, setEnd] = useState('')
  const [note, setNote] = useState('')
  const [touched, setTouched] = useState(false)

  const result = useMemo(() => validateLeaveRequest({ type, startDate, endDate }, balance, TODAY), [type, startDate, endDate, balance])
  const available = availableDays(type, balance)
  const showErrors = touched || (startDate !== '' && endDate !== '')

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTouched(true)
        if (!result.canSubmit) return
        onSubmit({ type, startDate, endDate, days: result.days, note: note.trim() || undefined })
      }}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="lv-type">İzin türü</label>
          <select id="lv-type" className="input" value={type} onChange={(e) => setType(e.target.value as LeaveType)}>
            {TYPES.map((t) => (
              <option key={t} value={t}>{LEAVE_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="lv-start">Başlangıç</label>
          <input
            id="lv-start"
            type="date"
            className="input"
            min={TODAY}
            value={startDate}
            onChange={(e) => {
              setStart(e.target.value)
              if (!endDate || e.target.value > endDate) setEnd(e.target.value)
            }}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="lv-end">Bitiş</label>
          <input id="lv-end" type="date" className="input" min={startDate || TODAY} value={endDate} onChange={(e) => setEnd(e.target.value)} required />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="lv-note">Açıklama <span className="font-normal text-faint">(isteğe bağlı)</span></label>
        <input id="lv-note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ör. Yılbaşı tatili" maxLength={120} />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-card-muted px-4 py-3 text-sm" aria-live="polite">
        <span>
          Talep edilen: <b className="font-semibold">{result.days} iş günü</b>
        </span>
        {available !== null && (
          <span className="text-muted">
            Kullanılabilir {LEAVE_TYPE_LABELS[type].toLocaleLowerCase('tr-TR')}: <b className="font-semibold text-ink">{available} gün</b>
            {type === 'yillik' && balance.pendingAnnualDays > 0 && ` (onay bekleyen ${balance.pendingAnnualDays} gün düşüldü)`}
          </span>
        )}
      </div>

      {showErrors && result.errors.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {result.errors.map((e) => (
            <li key={e} className="flex items-center gap-2"><AlertCircle className="size-4 shrink-0" aria-hidden="true" />{e}</li>
          ))}
        </ul>
      )}
      {result.warnings.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
          {result.warnings.map((w) => (
            <li key={w} className="flex items-center gap-2"><AlertTriangle className="size-4 shrink-0" aria-hidden="true" />{w}</li>
          ))}
        </ul>
      )}
      {result.canSubmit && (
        <p className="flex items-center gap-2 text-sm text-ok">
          <CheckCircle2 className="size-4" aria-hidden="true" /> Talep gönderilmeye hazır; yöneticinizin onayına iletilecek.
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>Vazgeç</Button>
        <Button type="submit" disabled={showErrors && !result.canSubmit}>Talebi gönder</Button>
      </div>
    </form>
  )
}
