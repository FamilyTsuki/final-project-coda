import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../hooks/useAsync'
import { useSulfur } from '../hooks/useSulfur'
import { hasPermission } from '../config/permissions'
import { fetchSulfurHistory, simulateSulfurSpike } from '../services/colony'
import { errorMessage } from '../services/http'
import type { SulfurReading } from '../types/colony'
import { formatPercent } from '../utils/format'
import { SULFUR_HISTORY_MINUTES, SULFUR_THRESHOLD } from '../utils/sulfur'
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { Button } from '../components/ui/Button'
import { AsyncContent } from '../components/ui/AsyncContent'
import { StatusMessage } from '../components/ui/StatusMessage'
import { SulfurChart } from '../components/sulfur/SulfurChart'
import { SulfurGauge } from '../components/sulfur/SulfurGauge'
import '../assets/css/colony.css'

type Stats = {
  min: number
  max: number
  avg: number
}

type Series = {
  readings: SulfurReading[]
  now: number
}

function mergeSeries(history: readonly SulfurReading[], recent: readonly SulfurReading[]): Series {
  const byDate = new Map<string, SulfurReading>()
  for (const reading of [...history, ...recent]) byDate.set(reading.date, reading)
  const sorted = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
  const last = sorted.at(-1)
  const now = last ? new Date(last.date).getTime() : 0
  const cutoff = now - SULFUR_HISTORY_MINUTES * 60000
  return { readings: sorted.filter((reading) => new Date(reading.date).getTime() >= cutoff), now }
}

function computeStats(readings: readonly SulfurReading[]): Stats | null {
  if (readings.length === 0) return null
  const values = readings.map((reading) => reading.taux)
  const sum = values.reduce((total, value) => total + value, 0)
  return { min: Math.min(...values), max: Math.max(...values), avg: sum / values.length }
}

export function Moniteur() {
  const { user } = useAuth()
  const { level, recent, error: liveError, pushReading } = useSulfur()
  const canSimulate = hasPermission(user?.role, 'toxicity:simulate')
  const history = useAsync((signal) => fetchSulfurHistory(SULFUR_HISTORY_MINUTES, signal), 'sulfur-history')
  const [spikeError, setSpikeError] = useState<string | null>(null)
  const [spiking, setSpiking] = useState(false)

  const series = useMemo(
    () => (history.data ? mergeSeries(history.data, recent) : null),
    [history.data, recent],
  )
  const stats = useMemo(() => computeStats(series?.readings ?? []), [series])

  const handleSpike = async () => {
    setSpiking(true)
    setSpikeError(null)
    try {
      pushReading(await simulateSulfurSpike())
    } catch (caught) {
      setSpikeError(errorMessage(caught))
    } finally {
      setSpiking(false)
    }
  }

  const summary = stats
    ? `Courbe du taux de soufre sur ${SULFUR_HISTORY_MINUTES} minutes : minimum ${formatPercent(stats.min)}, maximum ${formatPercent(stats.max)}, moyenne ${formatPercent(stats.avg)}.`
    : 'Courbe du taux de soufre : aucune mesure disponible.'

  return (
    <section className="monitor" aria-labelledby="monitor-title">
      <PageHeader kicker="Soufre dans l’air · données temps réel" title="Moniteur de toxicité" titleId="monitor-title" />

      <div className="monitor__layout">
        <CopperPanel title="Taux de soufre — dernière heure" className="monitor__chart">
          <AsyncContent
            data={series}
            loading={history.loading}
            error={history.error}
            onRetry={history.reload}
            loadingLabel="Calibrage des capteurs…"
          >
            {(data) => (
              <SulfurChart readings={data.readings} windowMinutes={SULFUR_HISTORY_MINUTES} now={data.now} summary={summary} />
            )}
          </AsyncContent>
          <p className="monitor__note">Mesure toutes les 5 s · moyenne glissante.</p>
        </CopperPanel>

        <div className="monitor__aside">
          <CopperPanel title="Relevé actuel">
            <SulfurGauge level={level} />
            {liveError && level === null && <StatusMessage tone="error">{liveError}</StatusMessage>}
            {stats && (
              <dl className="monitor__stats">
                <div>
                  <dt>Minimum (1 h)</dt>
                  <dd>{formatPercent(stats.min)}</dd>
                </div>
                <div>
                  <dt>Maximum (1 h)</dt>
                  <dd>{formatPercent(stats.max)}</dd>
                </div>
                <div>
                  <dt>Moyenne</dt>
                  <dd>{formatPercent(stats.avg)}</dd>
                </div>
              </dl>
            )}
          </CopperPanel>

          <CopperPanel title="Alerte rouge" className="monitor__alert">
            <p>
              Quand le taux dépasse {SULFUR_THRESHOLD} %, toute l’interface bascule en Alerte Rouge (bordures,
              lumières, palette).
            </p>
            <div className="monitor__actions">
              {canSimulate && (
                <Button variant="danger" onClick={handleSpike} disabled={spiking}>
                  Simuler un pic
                </Button>
              )}
              <Link to="/" className="btn btn--ghost">
                Salle des machines
              </Link>
            </div>
            {spikeError && <StatusMessage tone="error">{spikeError}</StatusMessage>}
          </CopperPanel>
        </div>
      </div>
    </section>
  )
}
