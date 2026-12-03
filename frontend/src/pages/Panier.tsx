import {
  Form,
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useRouteLoaderData,
} from 'react-router'
import type { PanierActionData, panierLoader, rootLoader } from '../routes/loaders'

import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../hooks/useCart'
import { errorMessage } from '../services/http'
import type { CartLine } from '../types/shop'
import { computeTotals } from '../utils/cart'
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { ButtonLink, Button } from '../components/ui/Button'
import { GearSpinner } from '../components/ui/GearSpinner'
import { StatusMessage } from '../components/ui/StatusMessage'
import { CheckoutSteps } from '../components/shop/CheckoutSteps'
import { CartLineItem } from '../components/shop/CartLineItem'
import { OrderSummary } from '../components/shop/OrderSummary'
import { DiscountForm } from '../components/shop/DiscountForm'
import '../assets/css/shop.css'

export function Panier() {
  const { lines, loading, error, discount, refresh, updateQuantity, removeItem } = useCart()
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const totals = computeTotals(lines, discount?.pourcentage ?? null)

  const runAction = async (line: CartLine, action: () => Promise<void>) => {
    setPendingId(line.produit_id)
    setActionError(null)
    try {
      await action()
    } catch (caught) {
      setActionError(errorMessage(caught))
    } finally {
      setPendingId(null)
    }
  }

  const isEmpty = lines.length === 0

  return (
    <section className="checkout" aria-labelledby="panier-title">
      <PageHeader kicker="Tunnel d’achat" title="Votre panier" titleId="panier-title">
        <CheckoutSteps current={1} />
      </PageHeader>

      <div className="checkout__layout">
        <CopperPanel className="checkout__main" title="Articles sélectionnés">
          {loading && isEmpty && <GearSpinner label="Inventaire du panier…" />}
          {error && (
            <StatusMessage
              tone="error"
              action={
                <Button variant="ghost" size="sm" onClick={() => void refresh()}>
                  Réessayer
                </Button>
              }
            >
              {error}
            </StatusMessage>
          )}
          {actionError && <StatusMessage tone="error">{actionError}</StatusMessage>}
          {!loading && !error && isEmpty && (
            <p className="empty-state">Votre panier est vide. Le comptoir regorge pourtant de trouvailles.</p>
          )}
          {!isEmpty && (
            <ul className="cart-lines">
              {lines.map((line) => (
                <CartLineItem
                  key={line.produit_id}
                  line={line}
                  pending={pendingId === line.produit_id}
                  onQuantityChange={(target, quantity) =>
                    void runAction(target, () => updateQuantity(target.produit_id, quantity))
                  }
                  onRemove={(target) => void runAction(target, () => removeItem(target.produit_id))}
                />
              ))}
            </ul>
          )}
          <p className="checkout__back">
            <Link to="/catalogue" className="text-link">
              ‹ Continuer mes achats
            </Link>
          </p>
        </CopperPanel>

        <OrderSummary
          totals={totals}
          discountLabel={discount ? `${discount.code} (${discount.pourcentage} %)` : null}
          footer={
            <ButtonLink
              to="/commande/livraison"
              size="lg"
              block
              aria-disabled={isEmpty}
              tabIndex={isEmpty ? -1 : undefined}
              onClick={(event) => {
                if (isEmpty) event.preventDefault()
              }}
            >
              Valider la commande
            </ButtonLink>
          }
        >
          <DiscountForm />
        </OrderSummary>
      </div>
    </section>
  )
}

  const { user, cart } = useRouteLoaderData<typeof rootLoader>('root')!
  const { promo, promoError } = useLoaderData<typeof panierLoader>()
  const actionData = useActionData<PanierActionData>()
  const busy = useNavigation().state !== 'idle'

  const hasStockIssue = cart.items.some(
    (item) => item.stock <= 0 || item.stock_insuffisant,
  )

  const discount = promo ? Math.round((cart.total * promo.pourcentage) / 100) : 0
  const finalTotal = Math.max(0, cart.total - discount)

  return (
    <main>
      <h1>Panier</h1>
      <p>
        <Link to="/">← Retour au comptoir</Link>
      </p>

      {actionData?.error && <p role="alert">{actionData.error}</p>}
      {actionData?.message && <p role="status">{actionData.message}</p>}

      {actionData?.order && (
        <section aria-labelledby="order-confirmation-heading">
          <h2 id="order-confirmation-heading">
            Récapitulatif de la commande #{actionData.order.id}
          </h2>
          <p>Statut : {actionData.order.statut}</p>
          {actionData.order.boutique__code_promos && (
            <p>
              Code promo appliqué : {actionData.order.boutique__code_promos.code} (-
              {actionData.order.boutique__code_promos.pourcentage} %)
            </p>
          )}
          <ul>
            {actionData.order.boutique__lignes_commande.map((line) => (
              <li key={`${line.commande_id}-${line.produit_id}`}>
                {line.boutique__produits.nom} × {line.quantite} —{' '}
                {(line.prix_unitaire * line.quantite).toLocaleString('fr-FR')} jetons
              </li>
            ))}
          </ul>
          <p>
            <strong>
              Total payé : {actionData.order.total.toLocaleString('fr-FR')} jetons
            </strong>
          </p>
        </section>
      )}

      {cart.items.length === 0 ? (
        <section>
          <p>Votre panier est vide.</p>
          <p>
            <Link to="/">Retourner au comptoir</Link>
          </p>
        </section>
      ) : (
        <>
          <section aria-labelledby="cart-items-heading">
            <h2 id="cart-items-heading">Articles dans votre panier</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Produit</th>
                  <th scope="col">Prix unitaire</th>
                  <th scope="col">Stock disponible</th>
                  <th scope="col">Quantité</th>
                  <th scope="col">Sous-total</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cart.items.map((item) => (
                  <tr key={item.produit_id}>
                    <td>
                      <strong>{item.nom}</strong>
                      {item.description && <p>{item.description}</p>}
                      {item.stock === 0 && (
                        <p role="alert">
                          Produit en rupture de stock. Veuillez le supprimer pour
                          valider la commande.
                        </p>
                      )}
                      {item.stock > 0 && item.stock_insuffisant && (
                        <div role="alert">
                          <p>
                            Stock insuffisant : seulement {item.stock} disponible(s).
                          </p>
                          <Form method="post">
                            <input
                              type="hidden"
                              name="produit_id"
                              value={item.produit_id}
                            />
                            <input type="hidden" name="quantite" value={item.stock} />
                            <button
                              type="submit"
                              name="intent"
                              value="update"
                              disabled={busy}
                            >
                              Ajuster au stock ({item.stock})
                            </button>
                          </Form>
                        </div>
                      )}
                    </td>
                    <td>{item.prix.toLocaleString('fr-FR')} jetons</td>
                    <td>{item.stock}</td>
                    <td>
                      <Form method="post">
                        <input
                          type="hidden"
                          name="produit_id"
                          value={item.produit_id}
                        />
                        <input
                          type="hidden"
                          name="quantite"
                          value={item.quantite - 1}
                        />
                        <button
                          type="submit"
                          name="intent"
                          value="update"
                          disabled={busy || item.quantite <= 1}
                          aria-label={`Diminuer la quantité de ${item.nom}`}
                        >
                          -
                        </button>
                      </Form>{' '}
                      <span>{item.quantite}</span>{' '}
                      <Form method="post">
                        <input
                          type="hidden"
                          name="produit_id"
                          value={item.produit_id}
                        />
                        <input
                          type="hidden"
                          name="quantite"
                          value={item.quantite + 1}
                        />
                        <button
                          type="submit"
                          name="intent"
                          value="update"
                          disabled={busy || item.quantite >= item.stock}
                          aria-label={`Augmenter la quantité de ${item.nom}`}
                        >
                          +
                        </button>
                      </Form>
                    </td>
                    <td>{item.sous_total.toLocaleString('fr-FR')} jetons</td>
                    <td>
                      <Form method="post">
                        <input
                          type="hidden"
                          name="produit_id"
                          value={item.produit_id}
                        />
                        <button
                          type="submit"
                          name="intent"
                          value="remove"
                          disabled={busy}
                          aria-label={`Supprimer ${item.nom} du panier`}
                        >
                          Supprimer
                        </button>
                      </Form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="promo-heading">
            <h2 id="promo-heading">Code promo</h2>
            <Form method="get">
              <label htmlFor="promo-code">Code promo</label>{' '}
              <input
                key={promo?.code ?? ''}
                id="promo-code"
                type="text"
                name="promo"
                defaultValue={promo?.code ?? ''}
                disabled={busy}
              />{' '}
              <button type="submit" disabled={busy}>
                Appliquer
              </button>
              {promo && (
                <>
                  {' '}
                  <Link to="/panier">Retirer le code</Link>
                </>
              )}
            </Form>
            {promoError && <p role="alert">{promoError}</p>}
            {promo && (
              <p>
                Réduction active : {promo.code} (-{promo.pourcentage} %)
              </p>
            )}
          </section>

          <section aria-labelledby="summary-heading">
            <h2 id="summary-heading">Récapitulatif</h2>
            <p>Nombre total d&apos;articles : {cart.totalItems}</p>
            <p>Sous-total : {cart.total.toLocaleString('fr-FR')} jetons</p>
            {promo && (
              <p>
                Remise ({promo.code}) : -{discount.toLocaleString('fr-FR')} jetons
              </p>
            )}
            <p>
              <strong>Total : {finalTotal.toLocaleString('fr-FR')} jetons</strong>
            </p>

            {hasStockIssue && (
              <p role="alert">
                Certains articles dépassent le stock disponible ou sont en rupture.
                Ajustez ou supprimez ces articles avant de valider.
              </p>
            )}

            {!user && (
              <p>
                Connectez-vous pour finaliser le paiement et valider votre
                commande.
              </p>
            )}

            <div>
              <Form method="post">
                <button type="submit" name="intent" value="clear" disabled={busy}>
                  Vider le panier
                </button>
              </Form>{' '}
              {user ? (
                <Form method="post">
                  <input
                    type="hidden"
                    name="code_promo"
                    value={promo?.code ?? ''}
                  />
                  <button
                    type="submit"
                    name="intent"
                    value="checkout"
                    disabled={busy || hasStockIssue}
                  >
                    Valider la commande
                  </button>
                </Form>
              ) : (
                <p>
                  <Link to="/login" state={{ from: '/panier' }}>
                    Se connecter pour payer
                  </Link>{' '}
                  | <Link to="/register">S&apos;inscrire</Link>
                </p>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  )
}
