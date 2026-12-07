import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { ROLE_LABELS, ROLE_SUMMARIES } from '../../config/permissions'
import { fetchAdminUsers, updateUserRole, deleteAdminUser } from '../../services/admin'
import { errorMessage } from '../../services/http'
import type { AdminUser } from '../../types/admin'
import { ROLE_VALUES, isRole, type Role } from '../../types/roles'
import { formatDate } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { SelectField, TextField } from '../../components/ui/FormFields'
import { Button } from '../../components/ui/Button'
import { StatusMessage } from '../../components/ui/StatusMessage'
import '../../assets/css/admin.css'

type RoleFilter = 'all' | Role

const ROLE_OPTIONS = ROLE_VALUES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))
const FILTER_OPTIONS = [{ value: 'all', label: 'Tous les rôles' }, ...ROLE_OPTIONS]

export function AdminUsers() {
  const { user: currentUser } = useAuth()
  const users = useAsync((signal) => fetchAdminUsers(signal), 'admin-users')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [returnFocusId, setReturnFocusId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr')
    return (users.data ?? []).filter(
      (entry) =>
        (roleFilter === 'all' || entry.role === roleFilter) &&
        (query === '' || entry.pseudo.toLocaleLowerCase('fr').includes(query) || entry.email.toLocaleLowerCase('fr').includes(query)),
    )
  }, [users.data, search, roleFilter])

  const changeRole = async (target: AdminUser, role: Role) => {
    setPendingId(target.id)
    setFeedback(null)
    try {
      const updated = await updateUserRole(target.id, role)
      users.setData((previous) => (previous ?? []).map((entry) => (entry.id === target.id ? { ...entry, role: updated.role } : entry)))
      setFeedback({ tone: 'success', text: `${target.pseudo} est désormais ${ROLE_LABELS[role]}.` })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPendingId(null)
    }
  }

  const removeUser = async (target: AdminUser) => {
    setPendingId(target.id)
    setFeedback(null)
    try {
      await deleteAdminUser(target.id)
      users.setData((previous) => (previous ?? []).filter((entry) => entry.id !== target.id))
      setConfirmDeleteId(null)
      setFeedback({ tone: 'success', text: `Le compte de ${target.pseudo} a été supprimé.` })
      document.getElementById('contenu-admin')?.focus()
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPendingId(null)
    }
  }

  const columns: readonly Column<AdminUser>[] = [
    { key: 'pseudo', header: 'Citoyen', render: (row) => row.pseudo },
    { key: 'email', header: 'Email', render: (row) => row.email },
    {
      key: 'role',
      header: 'Rôle',
      render: (row) => (
        <select
          className="field__control field__control--inline"
          value={row.role}
          aria-label={`Rôle de ${row.pseudo}`}
          disabled={pendingId === row.id || row.id === currentUser?.id}
          onChange={(event) => {
            if (isRole(event.target.value)) void changeRole(row, event.target.value)
          }}
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ),
    },
    { key: 'creation', header: 'Inscription', render: (row) => formatDate(row.date_creation) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        if (row.id === currentUser?.id) {
          return <span className="user-actions__self">Session active</span>
        }
        if (confirmDeleteId === row.id) {
          return (
            <div className="user-actions">
              <Button
                variant="danger"
                size="sm"
                disabled={pendingId === row.id}
                onClick={() => void removeUser(row)}
                aria-label={`Confirmer la suppression de ${row.pseudo}`}
              >
                Confirmer
              </Button>
              <Button
                variant="ghost"
                size="sm"
                autoFocus
                disabled={pendingId === row.id}
                onClick={() => {
                  setConfirmDeleteId(null)
                  setReturnFocusId(row.id)
                }}
                aria-label={`Annuler la suppression de ${row.pseudo}`}
              >
                Annuler
              </Button>
            </div>
          )
        }
        let focusBack = false
        if (returnFocusId === row.id) {
          focusBack = true
        }
        return (
          <Button
            variant="danger"
            size="sm"
            autoFocus={focusBack}
            disabled={pendingId === row.id}
            onClick={() => {
              setReturnFocusId(null)
              setConfirmDeleteId(row.id)
            }}
            aria-label={`Supprimer le compte de ${row.pseudo}`}
          >
            Supprimer
          </Button>
        )
      },
    },
  ]

  return (
    <section aria-labelledby="admin-users-title">
      <PageHeader kicker="Dashboard d’administration" title="Utilisateurs & rôles" titleId="admin-users-title" />

      <CopperPanel className="admin-block">
        <div className="admin-toolbar">
          <TextField
            label="Rechercher un citoyen"
            type="search"
            placeholder="Pseudo ou email…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <SelectField
            label="Filtrer par rôle"
            options={FILTER_OPTIONS}
            value={roleFilter}
            onChange={(event) => {
              const value = event.target.value
              if (value === 'all' || isRole(value)) setRoleFilter(value)
            }}
          />
        </div>
        {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}
        <AsyncContent data={users.data} loading={users.loading} error={users.error} onRetry={users.reload}>
          {() => (
            <DataTable
              caption="Liste des citoyens"
              columns={columns}
              rows={filtered}
              rowKey={(row) => row.id}
              empty="Aucun citoyen ne correspond."
            />
          )}
        </AsyncContent>
      </CopperPanel>

      <ul className="role-legend" aria-label="Légende des rôles">
        {ROLE_VALUES.map((role) => (
          <li key={role}>
            <strong>{ROLE_LABELS[role]}</strong> {ROLE_SUMMARIES[role]}
          </li>
        ))}
      </ul>
    </section>
  )
}
