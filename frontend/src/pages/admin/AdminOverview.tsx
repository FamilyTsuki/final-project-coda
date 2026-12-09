import { Link } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { useSulfur } from '../../hooks/useSulfur'
import { hasPermission } from '../../config/permissions'
import { fetchAdminOrders, fetchAdminStats } from '../../services/admin'
import type { AdminOrderSummary, AdminStats } from '../../types/admin'
import { formatDateTime, formatNumber, formatShortTokens, orderNumber } from '../../utils/format'
import { sulfurVerdict } from '../../utils/sulfur'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { KpiTile } from '../../components/ui/KpiTile'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { Badge } from '../../components/ui/Badge'
import { statusInfo } from '../../components/admin/orderStatus'
import '../../assets/css/admin.css'
import { Percent } from '../../components/ui/Percent'

const RECENT_COLUMNS: readonly Column<AdminOrderSummary>[] = [
  { key: 'numero', header: 'N°', render: (row) => orderNumber(row.id, row.date_commande) },
  { key: 'client', header: 'Citoyen', render: (row) => row.client },
  { key: 'total', header: 'Total', numeric: true, render: (row) => formatShortTokens(row.total) },
  {
    key: 'statut',
    header: 'Statut',
    render: (row) => {
      const info = statusInfo(row.statut)
      return <Badge tone={info.tone}>{info.label}</Badge>
    },
  },
  { key: 'date', header: 'Date', render: (row) => formatDateTime(row.date_commande) },
]

function SalesChart({ days }: { days: AdminStats['ventes_7_jours'] }) {
  const max = Math.max(1, ...days.map((day) => day.total))
  return (
    <ol className="sales-chart" aria-label="Ventes des 7 derniers cycles, en jetons">
      {days.map((day, index) => (
        <li key={day.jour} className={`sales-chart__bar${index === days.length - 1 ? ' sales-chart__bar--today' : ''}`}>
          <span className="sales-chart__value">{formatNumber(day.total)}</span>
          <span className="sales-chart__fill" style={{ height: `${(day.total / max) * 100}%` }} aria-hidden="true" />
          <span className="sales-chart__label">{day.jour}</span>
        </li>
      ))}
    </ol>
  )
}

export function AdminOverview() {
  const { user } = useAuth()
  const { level } = useSulfur()
  const canReadOrders = hasPermission(user?.role, 'orders:readAll')
  const stats = useAsync((signal) => fetchAdminStats(signal), 'admin-stats')
  const recent = useAsync(
    (signal) => (canReadOrders ? fetchAdminOrders(undefined, 1, signal) : Promise.resolve(null)),
    `admin-recent-${canReadOrders}`,
  )

  return (
    <section aria-labelledby="admin-overview-title">
      <PageHeader kicker="Dashboard d’administration" title="Vue d’ensemble" titleId="admin-overview-title" />

      <AsyncContent data={stats.data} loading={stats.loading} error={stats.error} onRetry={stats.reload}>
        {(data) => (
          <>
            <div className="kpi-grid">
              <KpiTile label="Ventes du jour" value={formatShortTokens(data.ventes_jour)} />
              <KpiTile label="Commandes" value={formatNumber(data.commandes)} />
              <KpiTile label="Citoyens actifs" value={formatNumber(data.citoyens_actifs)} />
              <KpiTile
                label="Soufre"
                value={<Percent>{level === null ? '— %' : `${Math.round(level)} %`}</Percent>}
                hint={level === null ? 'Relevé indisponible' : sulfurVerdict(level)}
              />
            </div>
            <div className="admin-grid">
              <CopperPanel title="Ventes — 7 derniers cycles">
                <SalesChart days={data.ventes_7_jours} />
              </CopperPanel>
              <CopperPanel title="À traiter">
                <ul className="todo-list">
                  <li>
                    <Link to="/admin/commandes" className="todo-list__link">
                      <span className="todo-list__dot todo-list__dot--warn" aria-hidden="true" />
                      {data.commandes_en_preparation} commande{data.commandes_en_preparation > 1 ? 's' : ''} en préparation
                      <span aria-hidden="true">›</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin/produits" className="todo-list__link">
                      <span className="todo-list__dot todo-list__dot--danger" aria-hidden="true" />
                      {data.produits_en_rupture} produit{data.produits_en_rupture > 1 ? 's' : ''} en rupture de stock
                      <span aria-hidden="true">›</span>
                    </Link>
                  </li>
                  {hasPermission(user?.role, 'chat:access') && (
                    <li>
                      <Link to="/admin/telegraphe" className="todo-list__link">
                        <span className="todo-list__dot todo-list__dot--warn" aria-hidden="true" />
                        Consulter le télégraphe
                        <span aria-hidden="true">›</span>
                      </Link>
                    </li>
                  )}
                </ul>
              </CopperPanel>
            </div>
          </>
        )}
      </AsyncContent>

      {canReadOrders && (
        <CopperPanel title="Dernières commandes" className="admin-block">
          <AsyncContent data={recent.data} loading={recent.loading} error={recent.error} onRetry={recent.reload}>
            {(data) => (
              <DataTable
                caption="Dernières commandes"
                columns={RECENT_COLUMNS}
                rows={(data?.commandes ?? []).slice(0, 5)}
                rowKey={(row) => row.id}
                empty="Aucune commande pour le moment."
              />
            )}
          </AsyncContent>
        </CopperPanel>
      )}
    </section>
  )
}
