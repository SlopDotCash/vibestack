'use client'

import { useState } from 'react'
import './reverse.css'

export interface LinkedTestCase {
  kind: string
  suite: string | null
  title: string
  file: string
  line: number
  revision?: string
  symbols?: string[]
}

export function TestSpecs({
  title = 'Related tests',
  tests,
  repoUrl = '',
  compact = false,
}: {
  title?: string
  tests: LinkedTestCase[]
  repoUrl?: string
  compact?: boolean
}) {
  const [open, setOpen] = useState(!compact)
  if (!tests || tests.length === 0) return null

  const files = new Set(tests.map((t) => t.file))

  return (
    <div className="rev-card not-prose">
      <button
        type="button"
        className="rev-header"
        style={{ width: '100%', border: 0, cursor: 'pointer', textAlign: 'left', borderBottom: open ? '1px solid var(--rev-border)' : 0 }}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div className="rev-badges">
          <span className="rev-badge">{tests.length} test{tests.length === 1 ? '' : 's'}</span>
          <span style={{ fontWeight: 600 }}>{title}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--rev-subtle)' }}>
            indexed across {files.size} test file{files.size === 1 ? '' : 's'}. No run results recorded here.
          </span>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--rev-subtle)' }}>{open ? 'Hide ▲' : 'Show ▼'}</span>
      </button>
      {open && (
        <div className="rev-body" style={{ paddingTop: '0.4rem', paddingBottom: '0.4rem' }}>
          {tests.map((tc, i) => {
            const revision = tc.revision ?? '0cb82c11200e6832700ba6e983a9477697ee934e'
            const href = repoUrl && /^[0-9a-f]{40}$/.test(revision) ? `${repoUrl}/blob/${revision}/${tc.file}#L${tc.line}` : ''
            return (
              <div key={`${tc.file}:${tc.line}:${i}`} className="rev-test-row">
                <div>
                  <span className="rev-badge" style={{ marginRight: '0.45rem', fontSize: '0.68rem' }}>{tc.kind}</span>
                  {tc.suite && <span style={{ color: 'var(--rev-subtle)', marginRight: '0.35rem' }}>{tc.suite} ›</span>}
                  <span>{tc.title}</span>
                </div>
                <div style={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                  {href ? (
                    <a href={href} target="_blank" rel="noreferrer" style={{ color: 'var(--rev-accent)', textDecoration: 'none' }}>
                      {tc.file}:{tc.line}
                    </a>
                  ) : (
                    <code>{tc.file}:{tc.line}</code>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
