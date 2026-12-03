import { useState } from 'react'
import { Link } from 'react-router'
import { useAsync } from '../../hooks/useAsync'
import { fetchAdminOrders, updateOrderStatus } from '../../services/admin'
import { errorMessage } from '../../services/http'
import type { AdminOrderSummary } from '../../types/admin'
import type { OrderStatus } from '../../types/shop'
import { formatDate, formatShortTokens, orderNumber } from '../../utils/format'
import { downloadCsv, toCsv } from '../../utils/csv'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { FilterChips } from '../../components/ui/FilterChips'
import { Button } from '../../components/ui/Button'
import { StatusMessage } from '../../components/ui/StatusMessage'
import { ORDER_STATUSES, isOrderStatus, statusInfo } from '../../components/admin/orderStatus'
import '../../assets/css/admin.css'

type Filter = 'all' | OrderStatus

const FILTERS: readonly { value: Filter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  ...ORDER_STATUSES.map((status) => ({ value: status.value, label: status.label })),
]

export function AdminOrders() {
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(1)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const orders = useAsync(
    (signal) => fetchAdminOrders(filter === 'all' ? undefined : filter, page, signal),
    `admin-orders-${filter}-${page}`,
  )

  const changeFilter = (value: Filter) => {
    setFilter(value)
    setPage(1)
  }

  const changeStatus = async (order: AdminOrderSummary, statut: OrderStatus) => {
    setFeedback(null)
    try {
      await updateOrderStatus(order.id, statut)
      orders.setData(
        (previous) =>
          previous && {
            ...previous,
            commandes: previous.commandes.map((entry) => (entry.id === order.id ? { ...entry, statut } : entry)),
          },
      )
      setFeedback({ tone: 'success', text: `Commande ${orderNumber(order.id, order.date_commande)} : ${statusInfo(statut).label}.` })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    }
  }

  const exportCsv = () => {
    if (!orders.data) return
    const rows = orders.data.commandes.map((order) => [
      orderNumber(order.id, order.date_commande),
      order.client,
      order.articles,
      order.total,
      order.paiement ?? '',
      statusInfo(order.statut).label,
      formatDate(order.date_commande),
    ])
    downloadCsv(
      `commandes-page-${orders.data.page}.csv`,
      toCsv(['N°', 'Citoyen', 'Articles', 'Total', 'Paiement', 'Statut', 'Date'], rows),
    )
  }

  const columns: readonly Column<AdminOrderSummary>[] = [
    { key: 'numero', header: 'N°', render: (row) => orderNumber(row.id, row.date_commande) },
    { key: 'client', header: 'Citoyen', render: (row) => row.client },
    { key: 'articles', header: 'Art.', numeric: true, render: (row) => row.articles },
    { key: 'total', header: 'Total', numeric: true, render: (row) => formatShortTokens(row.total) },
    { key: 'paiement', header: 'Paiement', render: (row) => row.paiement ?? '—' },
    {
      key: 'statut',
      header: 'Statut',
      render: (row) => (
        <select
          className={`field__control field__control--inline status-select status-select--${statusInfo(row.statut).tone}`}
          value={row.statut}
          aria-label={`Statut de la commande ${orderNumber(row.id, row.date_commande)}`}
          onChange={(event) => {
            if (isOrderStatus(event.target.value)) void changeStatus(row, event.target.value)
          }}
        >
          {ORDER_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'facture',
      header: 'Facture',
      render: (row) => (
        <Link to={`/factures/${row.id}`} className="text-link" aria-label={`Ouvrir la facture ${orderNumber(row.id, row.date_commande)}`}>
          Ouvrir
        </Link>
      ),
    },
  ]

  return (
    <section aria-labelledby="admin-orders-title">
      <PageHeader kicker="Dashboard d’administration" title="Commandes" titleId="admin-orders-title">
        <Button variant="ghost" onClick={exportCsv} disabled={!orders.data || orders.data.commandes.length === 0}>
          <i className="fa-solid fa-file-csv" aria-hidden="true" /> Exporter (CSV)
        </Button>
      </PageHeader>

      <CopperPanel className="admin-block">
        <FilterChips label="Filtrer par statut" options={FILTERS} value={filter} onChange={changeFilter} />
        {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}
        <AsyncContent data={orders.data} loading={orders.loading} error={orders.error} onRetry={orders.reload}>
          {(data) => (
            <>
              <DataTable
                caption="Commandes"
                columns={columns}
                rows={data.commandes}
                rowKey={(row) => row.id}
                empty="Aucune commande pour ce statut."
              />
              <nav className="pagination" aria-label="Pagination des commandes">
                <Button variant="link" onClick={() => setPage((value) => value - 1)} disabled={data.page <= 1}>
                  ‹ Précédent
                </Button>
                <span aria-current="page">
                  Page {data.page} / {Math.max(1, data.pages)}
                </span>
                <Button variant="link" onClick={() => setPage((value) => value + 1)} disabled={data.page >= data.pages}>
                  Suivant ›
                </Button>
              </nav>
            </>
          )}
        </AsyncContent>
      </CopperPanel>
    </section>
  )
}
