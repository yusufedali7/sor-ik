import { CalendarPlus, CheckCircle2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BalanceCards } from '../components/leaves/BalanceCards'
import { LeaveHistoryTable } from '../components/leaves/LeaveHistoryTable'
import { NewLeaveForm } from '../components/leaves/NewLeaveForm'
import { Button, IconButton } from '../components/ui/Button'
import { CardHeader } from '../components/ui/Card'
import { formatDateTR } from '../lib/dates'
import { getLeaveBalance } from '../lib/leave'
import { TODAY } from '../mocks'
import { useAppState } from '../state/AppState'

export default function MyLeavesPage() {
  const { currentEmployee, leaveRecords, addLeaveRequest } = useAppState()
  const [params, setParams] = useSearchParams()
  const formOpen = params.get('yeni') === '1'
  const [success, setSuccess] = useState<string | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const balance = useMemo(() => getLeaveBalance(currentEmployee, leaveRecords, TODAY), [currentEmployee, leaveRecords])
  const mine = useMemo(() => leaveRecords.filter((r) => r.employeeId === currentEmployee.id), [leaveRecords, currentEmployee.id])

  const setFormOpen = (open: boolean) => {
    const next = new URLSearchParams(params)
    if (open) next.set('yeni', '1')
    else next.delete('yeni')
    setParams(next, { replace: true })
  }

  useEffect(() => {
    if (formOpen) formRef.current?.querySelector<HTMLElement>('select, input')?.focus()
  }, [formOpen])

  // Kullanıcı değişince başarı mesajı önceki kişiye aitti; temizle.
  useEffect(() => setSuccess(null), [currentEmployee.id])

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 md:px-8 md:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">İzinlerim</h1>
          <p className="mt-1 text-sm text-muted">
            {currentEmployee.fullName} · İşe giriş {formatDateTR(currentEmployee.hireDate)} · Kıdem {balance.yearsOfService} yıl · Yönetici{' '}
            {currentEmployee.managerName}
          </p>
        </div>
        {!formOpen && (
          <Button onClick={() => { setSuccess(null); setFormOpen(true) }}>
            <CalendarPlus className="size-4" aria-hidden="true" /> Yeni izin talebi
          </Button>
        )}
      </header>

      {success && (
        <div role="status" className="fade-up flex items-center gap-3 rounded-xl border border-ok/30 bg-ok-soft px-4 py-3 text-sm text-ok">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          <p className="flex-1">{success}</p>
          <IconButton label="Mesajı kapat" onClick={() => setSuccess(null)} className="text-ok hover:text-ok">
            <X className="size-4" />
          </IconButton>
        </div>
      )}

      {formOpen && (
        <section ref={formRef} className="card fade-up" aria-labelledby="new-leave-title">
          <div className="border-b border-line px-5 py-4">
            <h2 id="new-leave-title" className="text-sm font-semibold">Yeni izin talebi</h2>
            <p className="mt-0.5 text-xs text-muted">Talebiniz {currentEmployee.managerName} onayına iletilir. Hafta sonları izin gününden sayılmaz.</p>
          </div>
          <div className="px-5 py-4">
            <NewLeaveForm
              key={currentEmployee.id}
              balance={balance}
              onCancel={() => setFormOpen(false)}
              onSubmit={(r) => {
                addLeaveRequest({ ...r, employeeId: currentEmployee.id })
                setFormOpen(false)
                setSuccess(
                  `${r.days} günlük talebiniz (${formatDateTR(r.startDate)}${r.endDate !== r.startDate ? ` – ${formatDateTR(r.endDate)}` : ''}) oluşturuldu ve "Bekliyor" durumunda.`,
                )
              }}
            />
          </div>
        </section>
      )}

      <BalanceCards balance={balance} />

      <section className="card overflow-hidden" aria-label="İzin geçmişi">
        <CardHeader title="İzin geçmişi" subtitle={`${mine.length} kayıt`} />
        <LeaveHistoryTable
          records={mine}
          emptyAction={
            <Button onClick={() => setFormOpen(true)}>
              <CalendarPlus className="size-4" aria-hidden="true" /> Yeni izin talebi
            </Button>
          }
        />
      </section>
    </div>
  )
}
