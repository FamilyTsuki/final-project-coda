import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { hasPermission } from '../../config/permissions'
import { useAsync } from '../../hooks/useAsync'
import { MISSING_ORDER, useOrderId } from '../../hooks/useOrderId'
import { fetchAdminOrderInvoice } from '../../services/admin'
import { fetchInvoice } from '../../services/orders'
import type { Order, PaymentMethod } from '../../types/shop'
import { orderTotals } from '../../utils/cart'
import {
  formatDate,
  formatNumber,
  formatTokens,
  invoiceNumber,
  orderNumber,
} from '../../utils/format'
import { statusInfo } from '../../components/admin/orderStatus'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { Button } from '../../components/ui/Button'
import '../../assets/css/invoice.css'
import { TextWithPercents } from '../../components/ui/Percent'

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  carte: 'carte bancaire (simulé)',
  troc: 'troc (simulé)',
}

function InvoiceSheet({ order }: { order: Order }) {
  const totals = orderTotals(order)
  const paid = order.statut !== 'en_attente' && order.statut !== 'annulee'
  return (
    <article className="invoice" aria-labelledby="invoice-title">
      <header className="invoice__header">
        <div>
          <p className="invoice__brand">LE COMPTOIR DES CENDRES</p>
          <p className="invoice__muted">Galerie centrale · Zone franche</p>
        </div>
        <div className="invoice__id">
          <h1 id="invoice-title">FACTURE</h1>
          <p>N° {invoiceNumber(order.id_facture ?? order.id, order.date_commande)}</p>
        </div>
      </header>

      <section className="invoice__parties" aria-label="Informations de facturation">
        <div>
          <h2 className="invoice__label">Facturé à</h2>
          {order.livraison ? (
            <>
              <p>{order.livraison.destinataire}</p>
              <p className="invoice__muted">
                {order.livraison.secteur} — {order.livraison.adresse}
              </p>
              {order.client && (
                <p className="invoice__muted">
                  Compte : {order.client.pseudo} ({order.client.email})
                </p>
              )}
            </>
          ) : (
            <>
              <p>{order.client?.pseudo ?? 'Citoyen de la colonie'}</p>
              {order.client?.email && <p className="invoice__muted">{order.client.email}</p>}
            </>
          )}
        </div>
        <dl className="invoice__facts">
          <div>
            <dt>Date</dt>
            <dd>{formatDate(order.date_commande)}</dd>
          </div>
          <div>
            <dt>Commande</dt>
            <dd>{orderNumber(order.id, order.date_commande)}</dd>
          </div>
          <div>
            <dt>Statut</dt>
            <dd>{statusInfo(order.statut).label}</dd>
          </div>
          <div>
            <dt>Paiement</dt>
            <dd>{order.paiement ? PAYMENT_LABELS[order.paiement] : 'en attente'}</dd>
          </div>
        </dl>
      </section>

      <table className="invoice__table">
        <caption className="visually-hidden">Articles achetés</caption>
        <thead>
          <tr>
            <th scope="col">Articles achetés</th>
            <th scope="col" className="num">
              Qté
            </th>
            <th scope="col" className="num">
              P.U.
            </th>
            <th scope="col" className="num">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {order.lignes.map((line) => (
            <tr key={line.produit_id}>
              <td>
                <TextWithPercents text={line.nom} />
              </td>
              <td className="num">{line.quantite}</td>
              <td className="num">{formatNumber(line.prix_unitaire)}</td>
              <td className="num">{formatNumber(line.prix_unitaire * line.quantite)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {order.troc && order.troc.length > 0 && (
        <table className="invoice__table">
          <caption className="visually-hidden">Articles échangés</caption>
          <thead>
            <tr>
              <th scope="col">Articles échangés</th>
              <th scope="col" className="num">
                Qté
              </th>
              <th scope="col" className="num">
                P.U.
              </th>
              <th scope="col" className="num">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {order.troc.map((line, index) => (
              <tr key={`${line.produit_id}-${index}`}>
                <td>
                  <TextWithPercents text={line.nom} />
                </td>
                <td className="num">{line.quantite}</td>
                <td className="num">{formatNumber(line.prix_unitaire)}</td>
                <td className="num">{formatNumber(line.prix_unitaire * line.quantite)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <dl className="invoice__totals">
        <div>
          <dt>Sous-total</dt>
          <dd>{formatTokens(totals.sousTotal)}</dd>
        </div>
        {totals.remise > 0 && (
          <div>
            <dt>Remise{order.code_promo ? ` ${order.code_promo}` : ''}</dt>
            <dd>− {formatTokens(totals.remise)}</dd>
          </div>
        )}
        <div>
          <dt>Coursier à vapeur</dt>
          <dd>{formatTokens(totals.frais)}</dd>
        </div>
        <div className="invoice__grand-total">
          <dt>TOTAL À PAYER</dt>
          <dd>{formatTokens(totals.total)}</dd>
        </div>
      </dl>

      {paid && (
        <p className="invoice__stamp">
          <span aria-hidden="true">PAYÉ</span>
          <span className="visually-hidden">Facture payée</span>
        </p>
      )}

      <footer className="invoice__footer">
        Merci de commercer avec la colonie. Conservez ce reçu jusqu’au prochain ravitaillement.
      </footer>
    </article>
  )
}

export function Facture() {
  const orderId = useOrderId()
  const location = useLocation()
  const { user } = useAuth()
  const from = (location.state as { from?: string } | null)?.from
  const canReadAllOrders = hasPermission(user?.role, 'orders:readAll')
  const useAdminEndpoint = Boolean(from === '/admin/commandes' && canReadAllOrders)
  const invoice = useAsync((signal) => {
    if (orderId === null) return Promise.reject(new Error(MISSING_ORDER))
    return useAdminEndpoint
      ? fetchAdminOrderInvoice(orderId, signal)
      : fetchInvoice(orderId, signal)
  }, `invoice-${orderId}-${useAdminEndpoint}`)

  if (orderId === null) return <Navigate to="/404" replace />

  return (
    <section className="invoice-page">
      <div className="invoice-page__toolbar">
        {from === '/admin/commandes' ? (
          <Link to="/admin/commandes" className="text-link">
            ‹ Retour aux commandes
          </Link>
        ) : (
          <>
            <Link to={`/commande/${orderId}/confirmation`} className="text-link">
              ‹ Retour à la commande
            </Link>
            {canReadAllOrders && (
              <Link to="/admin/commandes" className="text-link">
                Commandes (admin)
              </Link>
            )}
          </>
        )}
        <Link to="/" className="text-link">
          Retour au comptoir
        </Link>
        <Button onClick={() => window.print()} disabled={!invoice.data}>
          <i className="fa-solid fa-print" aria-hidden="true" /> Imprimer ou enregistrer en PDF
        </Button>
      </div>
      <AsyncContent
        data={invoice.data}
        loading={invoice.loading}
        error={invoice.error}
        onRetry={invoice.reload}
        loadingLabel="Rédaction de la facture…"
      >
        {(data) => <InvoiceSheet order={data} />}
      </AsyncContent>
    </section>
  )
}
