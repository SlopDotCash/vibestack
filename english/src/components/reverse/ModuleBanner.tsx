'use client'

import './reverse.css'

export interface UsedByRef {
  relFile: string
  route: string
  symbols: string[]
}

export interface ModuleBannerProps {
  sourcePath: string
  sourceUrl?: string
  kind: string
  revision: string
  exportedCount: number
  internalCount: number
  uiCount: number
  testCount: number
  usedBy: UsedByRef[]
}

export function ModuleBanner({
  sourcePath,
  sourceUrl,
  kind,
  revision,
  exportedCount,
  internalCount,
  uiCount,
  testCount,
  usedBy,
}: ModuleBannerProps) {
  return (
    <div className="rev-card not-prose">
      <p className="rev-body">
        Historical source summary. Counts and line numbers describe the original import.
        Source links open the current branch. See the <a href="https://vibestack.fun/docs">maintained reference</a> for setup and supported targets.
      </p>
      <div className="rev-header">
        <div className="rev-badges">
          <span className="rev-badge rev-badge--accent">{kind}</span>
          {exportedCount > 0 && <span className="rev-badge">{exportedCount} exported</span>}
          {uiCount > 0 && <span className="rev-badge rev-badge--accent">{uiCount} UI preview{uiCount === 1 ? '' : 's'}</span>}
          {testCount > 0 && <span className="rev-badge">{testCount} indexed test{testCount === 1 ? '' : 's'}</span>}
          {internalCount > 0 && <span className="rev-badge">{internalCount} hidden internal</span>}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--rev-subtle)' }}>
          {sourceUrl ? (
            <a href={sourceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--rev-accent)', textDecoration: 'none' }}>
              {sourcePath}
            </a>
          ) : (
            <code>{sourcePath}</code>
          )}{' '}
          · <code>{revision}</code>
        </div>
      </div>
      {usedBy.length > 0 && (
        <div className="rev-body" style={{ paddingTop: '0.6rem', paddingBottom: '0.6rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--rev-subtle)', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Used by ({usedBy.length})
          </div>
          <div className="rev-badges">
            {usedBy.map((u) => (
              <a key={u.route} href={u.route} className="rev-badge" title={`References: ${u.symbols.join(', ')}`}>
                {u.relFile}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
