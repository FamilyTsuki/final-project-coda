import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAsync } from '../../hooks/useAsync'
import { fetchAdminOrders } from '../../services/admin'
import type { AdminOrderSummary } from '../../types/admin'
import type { OrderStatus } from '../../types/shop'
import { formatDate, formatShortTokens, invoiceNumber, orderNumber } from '../../utils/format'
import { downloadCsv, toCsv } from '../../utils/csv'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { FilterChips } from '../../components/ui/FilterChips'
import { TextField } from '../../components/ui/FormFields'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { ORDER_STATUSES, statusInfo } from '../../components/admin/orderStatus'
import '../../assets/css/admin.css'

type Filter = 'all' | OrderStatus

const FILTERS: readonly { value: Filter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  ...ORDER_STATUSES.map((status) => ({ value: status.value, label: status.label })),
]

function formatPayment(paiement: string | null): string {
  if (paiement === 'carte') return 'Carte'
  if (paiement === 'troc') return 'Troc'
  return paiement ?? '—'
}

export function AdminOrders() {
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const trimmed = search.trim()
    if (trimmed === debouncedSearch) return
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed)
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [search, debouncedSearch])

  const orders = useAsync(
    (signal) =>
      fetchAdminOrders(filter === 'all' ? undefined : filter, page, signal, debouncedSearch),
    `admin-orders-${filter}-${page}-${debouncedSearch}`,
  )

  const changeFilter = (value: Filter) => {
    setFilter(value)
    setPage(1)
  }

  const exportCsv = () => {
    if (!orders.data) return
    const rows = orders.data.commandes.map((order) => [
      orderNumber(order.id, order.date_commande),
      order.id_facture ? invoiceNumber(order.id_facture, order.date_commande) : '',
      order.client,
      order.articles,
      order.total,
      order.paiement ?? '',
      statusInfo(order.statut).label,
      formatDate(order.date_commande),
    ])
    downloadCsv(
      `commandes-page-${orders.data.page}.csv`,
      toCsv(['N°', 'Facture', 'Citoyen', 'Articles', 'Total', 'Paiement', 'Statut', 'Date'], rows),
    )
  }

  const columns: readonly Column<AdminOrderSummary>[] = [
    { key: 'numero', header: 'N°', render: (row) => orderNumber(row.id, row.date_commande) },
    { key: 'client', header: 'Citoyen', render: (row) => row.client },
    { key: 'articles', header: 'Art.', numeric: true, render: (row) => row.articles },
    { key: 'total', header: 'Total', numeric: true, render: (row) => formatShortTokens(row.total) },
    { key: 'paiement', header: 'Paiement', render: (row) => formatPayment(row.paiement) },
    {
      key: 'statut',
      header: 'Statut',
      render: (row) => {
        const info = statusInfo(row.statut)
        return <Badge tone={info.tone}>{info.label}</Badge>
      },
    },
    {
      key: 'facture',
      header: 'Facture',
      render: (row) => {
        let hiddenPrefix = ''
        let visibleText = 'Ouvrir'
        let hiddenSuffix = ` la facture de la commande ${orderNumber(row.id, row.date_commande)}`
        if (row.id_facture) {
          hiddenPrefix = 'Facture '
          visibleText = invoiceNumber(row.id_facture, row.date_commande)
          hiddenSuffix = ''
        }
        return (
          <Link
            to={`/factures/${row.id}`}
            state={{ from: '/admin/commandes' }}
            className="text-link"
          >
            <i className="fa-solid fa-file-invoice" aria-hidden="true" />{' '}
            <span className="visually-hidden">{hiddenPrefix}</span>
            {visibleText}
            <span className="visually-hidden">{hiddenSuffix}</span>
          </Link>
        )
      },
    },
  ]

  return (
    <section aria-labelledby="admin-orders-title">
      <PageHeader
        kicker="Dashboard d’administration"
        title="Commandes"
        titleId="admin-orders-title"
      >
        <Button
          variant="ghost"
          onClick={exportCsv}
          disabled={!orders.data || orders.data.commandes.length === 0}
        >
          <i className="fa-solid fa-file-csv" aria-hidden="true" /> Exporter (CSV)
        </Button>
      </PageHeader>

      <CopperPanel className="admin-block">
        <div className="admin-toolbar">
          <FilterChips
            label="Filtrer par statut"
            options={FILTERS}
            value={filter}
            onChange={changeFilter}
          />
          <TextField
            label="Rechercher une commande ou facture"
            type="search"
            placeholder="Citoyen, email, n° CV-… ou F-…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <AsyncContent
          data={orders.data}
          loading={orders.loading}
          error={orders.error}
          onRetry={orders.reload}
        >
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
                <Button
                  variant="link"
                  onClick={() => setPage((value) => value - 1)}
                  disabled={data.page <= 1}
                >
                  ‹ Précédent
                </Button>
                <span aria-current="page">
                  Page {data.page} / {Math.max(1, data.pages)} · {data.total} commande
                  {data.total > 1 ? 's' : ''}
                </span>
                <Button
                  variant="link"
                  onClick={() => setPage((value) => value + 1)}
                  disabled={data.page >= data.pages}
                >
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
