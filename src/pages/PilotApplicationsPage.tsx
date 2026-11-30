import { useEffect, useState } from 'react'
import { Search, ClipboardCheck } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/EmptyState'
import { Badge } from '../components/Badge'

type Status = 'pending' | 'contacted' | 'enrolled' | 'completed' | 'gift_card_sent' | 'declined'

type PilotApplicationRow = {
  id: string
  pilot: string
  full_name: string
  email: string
  us_state: string
  relationship: 'parent' | 'spouse_partner' | 'other_family' | 'professional_caregiver' | 'other'
  android_access: boolean
  caregiving_arrangement: 'coordinate_with_family' | 'live_apart' | 'work_with_caregiver' | 'other'
  heard_from: 'facebook' | 'instagram' | 'reddit' | 'creator' | 'agency_care_manager' | 'friend_family' | 'other'
  coordination_note: string | null
  eligible: boolean
  status: Status
  created_at: string
}

const RELATIONSHIP_LABELS: Record<string, string> = {
  parent: 'Parent',
  spouse_partner: 'Spouse / partner',
  other_family: 'Other family member',
  professional_caregiver: 'Professional caregiver',
  other: 'Other',
}

const STATUSES: Status[] = ['pending', 'contacted', 'enrolled', 'completed', 'gift_card_sent', 'declined']

const STATUS_LABELS: Record<Status, string> = {
  pending: 'Pending',
  contacted: 'Contacted',
  enrolled: 'Enrolled',
  completed: 'Completed',
  gift_card_sent: 'Gift card sent',
  declined: 'Declined',
}

const PAGE_SIZE = 20

export function PilotApplicationsPage() {
  const [rows, setRows] = useState<PilotApplicationRow[]>([])
  const [count, setCount] = useState(0)
  const [offset, setOffset] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<Status | ''>('')
  const [loading, setLoading] = useState(true)
  const [rowError, setRowError] = useState<string | null>(null)

  function load() {
    setLoading(true)
    const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) })
    if (search) params.set('search', search)
    if (statusFilter) params.set('status', statusFilter)

    api
      .get<{ data: PilotApplicationRow[]; pagination: { count: number } }>(`/admin/pilot-applications?${params}`)
      .then((res) => {
        setRows(res.data)
        setCount(res.pagination.count)
      })
      .finally(() => setLoading(false))
  }

  useEffect(load, [offset, search, statusFilter])

  async function handleStatusChange(row: PilotApplicationRow, nextStatus: Status) {
    const previousStatus = row.status
    setRowError(null)
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: nextStatus } : r)))

    try {
      await api.patch<{ data: { id: string; status: Status } }>(`/admin/pilot-applications/${row.id}`, {
        status: nextStatus,
      })
    } catch (err) {
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: previousStatus } : r)))
      setRowError(err instanceof ApiError ? err.message : 'Could not update status. Please try again.')
    }
  }

  return (
    <div>
      <PageHeader title="Pilot Applications" subtitle={`${count} applications to the US Family Pilot`} />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => {
              setOffset(0)
              setSearch(e.target.value)
            }}
            className="w-full rounded-lg border border-adlr-border bg-white py-2 pl-9 pr-3 text-sm focus:border-adlr-purple focus:outline-none focus:ring-2 focus:ring-adlr-purple-light"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setOffset(0)
            setStatusFilter(e.target.value as Status | '')
          }}
          className="rounded-lg border border-adlr-border bg-white px-3 py-2 text-sm focus:border-adlr-purple focus:outline-none focus:ring-2 focus:ring-adlr-purple-light"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {rowError && (
        <p className="mt-3 text-sm font-medium text-adlr-danger" role="alert">
          {rowError}
        </p>
      )}

      <div className="mt-4 overflow-hidden rounded-2xl border border-adlr-border bg-white shadow-sm shadow-slate-100/50">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-adlr-border bg-slate-50/60 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">State</th>
              <th className="px-5 py-3">Relationship</th>
              <th className="px-5 py-3">Android</th>
              <th className="px-5 py-3">Eligible</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Applied</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/80">
                <td className="px-5 py-3 font-medium text-slate-900">{r.full_name}</td>
                <td className="px-5 py-3 text-slate-600">{r.email}</td>
                <td className="px-5 py-3 text-slate-600">{r.us_state}</td>
                <td className="px-5 py-3">
                  <Badge variant="purple">{RELATIONSHIP_LABELS[r.relationship] || r.relationship}</Badge>
                </td>
                <td className="px-5 py-3">
                  <Badge variant={r.android_access ? 'success' : 'neutral'}>{r.android_access ? 'Yes' : 'No'}</Badge>
                </td>
                <td className="px-5 py-3">
                  <Badge variant={r.eligible ? 'success' : 'danger'}>{r.eligible ? 'Eligible' : 'Not eligible'}</Badge>
                </td>
                <td className="px-5 py-3">
                  <select
                    value={r.status}
                    onChange={(e) => handleStatusChange(r, e.target.value as Status)}
                    className="rounded-lg border border-adlr-border bg-white px-2 py-1.5 text-xs font-medium focus:border-adlr-purple focus:outline-none focus:ring-2 focus:ring-adlr-purple-light"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-5 py-3 text-slate-400">{new Date(r.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && rows.length === 0 && (
          <EmptyState
            icon={ClipboardCheck}
            title="No pilot applications yet"
            subtitle="They'll show up here as soon as someone applies on withtuora.com."
          />
        )}
      </div>

      {count > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between text-sm text-adlr-muted">
          <span>
            {count === 0 ? 0 : offset + 1}–{Math.min(offset + PAGE_SIZE, count)} of {count}
          </span>
          <div className="flex gap-2">
            <button
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
              className="rounded-lg border border-adlr-border px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={offset + PAGE_SIZE >= count}
              onClick={() => setOffset(offset + PAGE_SIZE)}
              className="rounded-lg border border-adlr-border px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
