'use client'

import { useState } from 'react'
import './reverse.css'

export interface UiNode {
  role: string
  tag?: string
  text?: string
  variantText?: { prop: string; value: string; whenTrue: string; whenFalse: string }
  label?: string
  href?: string
  placeholder?: string
  inputType?: string
  collection?: string
  condition?: string
  sample?: UiNode | null
  whenTrue?: UiNode | null
  whenFalse?: UiNode | null
  children?: UiNode[]
}

export interface UiProp {
  name: string
  type: string
  humanType?: string
  optional: boolean
}

export interface UiVariant {
  label: string
  props: Record<string, string | boolean>
}

export interface ComponentPreviewSpec {
  name: string
  props: UiProp[]
  variants: UiVariant[]
  tree: UiNode
}

function resolveNodeText(node: UiNode, activeProps: Record<string, string | boolean>): string | undefined {
  if (node.variantText && node.variantText.prop in activeProps) {
    return String(activeProps[node.variantText.prop]) === node.variantText.value
      ? node.variantText.whenTrue
      : node.variantText.whenFalse
  }
  return node.text
}

function ShallowNode({ node, activeProps }: { node: UiNode; activeProps: Record<string, string | boolean> }) {
  const [condState, setCondState] = useState(true)

  if (!node) return null
  const displayText = resolveNodeText(node, activeProps)

  if (node.role === 'component') {
    const label = `<${node.tag} />`
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {node.href ? (
          <a href={node.href} className="rev-wire-comp" title={`Go to ${node.tag} definition`}>
            {label} ↗
          </a>
        ) : (
          <span className="rev-wire-comp">{label}</span>
        )}
        {node.children && node.children.length > 0 && (
          <div style={{ paddingLeft: '0.75rem', borderLeft: '2px solid var(--rev-border)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {node.children.map((ch, idx) => <ShallowNode key={idx} node={ch} activeProps={activeProps} />)}
          </div>
        )}
      </div>
    )
  }

  if (node.role === 'heading') {
    const size = node.tag === 'h1' ? '1.15rem' : node.tag === 'h2' ? '1rem' : '0.9rem'
    return (
      <div style={{ fontWeight: 700, fontSize: size, display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
        {(displayText || node.label) && <span>{displayText || node.label}</span>}
        {node.children && node.children.length > 0
          ? node.children.map((ch, idx) => <ShallowNode key={idx} node={ch} activeProps={activeProps} />)
          : (!displayText && !node.label ? <span>{node.tag?.toUpperCase()} Heading</span> : null)}
      </div>
    )
  }

  if (node.role === 'header' || node.role === 'nav' || node.role === 'footer') {
    return (
      <div className="rev-wire-bar">
        <span className="rev-badge" style={{ fontSize: '0.68rem', textTransform: 'uppercase' }}>{node.role}</span>
        {node.label && <span style={{ fontSize: '0.75rem', color: 'var(--rev-subtle)' }}>{node.label}</span>}
        {displayText && <span style={{ fontWeight: 500 }}>{displayText}</span>}
        {node.children?.map((ch, idx) => <ShallowNode key={idx} node={ch} activeProps={activeProps} />)}
      </div>
    )
  }

  if (node.role === 'button') {
    return <span className="rev-wire-btn">{displayText || node.label || 'Action'}</span>
  }

  if (node.role === 'link') {
    const hasChildContent = Boolean(node.children && node.children.length > 0)
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', color: 'var(--rev-accent)', fontSize: '0.82rem', fontWeight: 500 }}>
        {displayText && <span style={{ textDecoration: 'underline' }}>{displayText}</span>}
        {hasChildContent
          ? node.children!.map((ch, idx) => <ShallowNode key={idx} node={ch} activeProps={activeProps} />)
          : (!displayText ? <span style={{ textDecoration: 'underline' }}>{node.label || node.href || 'Link'}</span> : null)}
      </div>
    )
  }

  if (node.role === 'input') {
    return (
      <div className="rev-wire-input">
        {node.placeholder || node.label || `${node.inputType || 'text'} input`}
      </div>
    )
  }

  if (node.role === 'repeat') {
    return (
      <div className="rev-wire-section">
        <span style={{ fontSize: '0.7rem', color: 'var(--rev-subtle)' }}>Repeats for each item in <code>{node.collection}</code></span>
        <div className="rev-wire-repeat">
          {[0, 1].map((i) => (
            <div key={i} className="rev-wire-section" style={{ borderStyle: 'solid' }}>
              {node.sample ? <ShallowNode node={node.sample} activeProps={activeProps} /> : <span style={{ color: 'var(--rev-subtle)' }}>Item #{i + 1}</span>}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (node.role === 'conditional') {
    // Auto-match active boolean variant prop if present
    const propMatch = node.condition && node.condition in activeProps ? Boolean(activeProps[node.condition]) : condState
    return (
      <div className="rev-wire-cond">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            type="button"
            className="rev-badge"
            style={{ cursor: 'pointer' }}
            onClick={() => setCondState((v) => !v)}
          >
            {propMatch ? '✓' : '✕'} when <code>{node.condition}</code> ({propMatch ? 'shown' : 'else'})
          </button>
        </div>
        {propMatch
          ? (node.whenTrue ? <ShallowNode node={node.whenTrue} activeProps={activeProps} /> : null)
          : (node.whenFalse ? <ShallowNode node={node.whenFalse} activeProps={activeProps} /> : <span style={{ fontSize: '0.75rem', color: 'var(--rev-subtle)' }}>(hidden)</span>)}
      </div>
    )
  }

  if (node.role === 'list') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', paddingLeft: '0.5rem' }}>
        {node.children?.map((ch, idx) => <ShallowNode key={idx} node={ch} activeProps={activeProps} />)}
      </div>
    )
  }

  if (node.role === 'text') {
    return (
      <div style={{ color: 'var(--rev-subtle)', fontSize: '0.82rem' }}>
        {displayText || node.label || 'Text content'}
        {node.children?.map((ch, idx) => <ShallowNode key={idx} node={ch} activeProps={activeProps} />)}
      </div>
    )
  }

  return (
    <div className="rev-wire-section">
      {(node.label || displayText) && (
        <div style={{ fontSize: '0.78rem', fontWeight: 500 }}>{node.label || displayText}</div>
      )}
      {node.children?.map((ch, idx) => <ShallowNode key={idx} node={ch} activeProps={activeProps} />)}
    </div>
  )
}

export function ComponentPreview({ spec }: { spec: ComponentPreviewSpec }) {
  const [view, setView] = useState<'preview' | 'props'>('preview')
  const [variantIdx, setVariantIdx] = useState(0)
  const activeProps = spec.variants?.[variantIdx]?.props ?? {}

  return (
    <div className="rev-card not-prose">
      <div className="rev-header">
        <div className="rev-badges">
          <span className="rev-badge rev-badge--accent">&lt;{spec.name} /&gt;</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--rev-subtle)' }}>Shallow UI Preview</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
          {spec.variants && spec.variants.length > 0 && view === 'preview' && (
            <div className="rev-tabs" role="tablist" aria-label="Variants">
              {spec.variants.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  className="rev-tab"
                  data-active={variantIdx === i}
                  onClick={() => setVariantIdx(i)}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
          <div className="rev-tabs" role="tablist" aria-label="View">
            <button type="button" className="rev-tab" data-active={view === 'preview'} onClick={() => setView('preview')}>
              Preview
            </button>
            <button type="button" className="rev-tab" data-active={view === 'props'} onClick={() => setView('props')}>
              Props ({spec.props.length})
            </button>
          </div>
        </div>
      </div>

      {view === 'preview' ? (
        <div className="rev-canvas">
          <div className="rev-wire-frame">
            <ShallowNode node={spec.tree} activeProps={activeProps} />
          </div>
        </div>
      ) : (
        <div className="rev-body">
          {spec.props.length === 0 ? (
            <div style={{ color: 'var(--rev-subtle)' }}>This component takes no props.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--rev-border)' }}>
                  <th style={{ padding: '0.4rem' }}>Prop</th>
                  <th style={{ padding: '0.4rem' }}>Type</th>
                  <th style={{ padding: '0.4rem' }}>Required</th>
                </tr>
              </thead>
              <tbody>
                {spec.props.map((p) => (
                  <tr key={p.name} style={{ borderBottom: '1px solid var(--rev-border)' }}>
                    <td style={{ padding: '0.4rem', fontWeight: 600 }}><code>{p.name}</code></td>
                    <td style={{ padding: '0.4rem', color: 'var(--rev-subtle)' }}>{p.humanType || p.type}</td>
                    <td style={{ padding: '0.4rem' }}>
                      <span className="rev-badge">{p.optional ? 'optional' : 'required'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
