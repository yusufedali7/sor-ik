import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClass } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="card">
        <EmptyState
          icon={Compass}
          title="Sayfa bulunamadı"
          description="Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir."
          action={
            <Link to="/" className={buttonClass('primary')}>
              Ana sayfaya dön
            </Link>
          }
        />
      </div>
    </div>
  )
}
