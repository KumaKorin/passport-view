import styled from '@emotion/styled'
import { Fragment, type ReactNode } from 'react'

const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])

const isSafeHref = (rawUrl: string): boolean => {
    try {
        const parsed = new URL(rawUrl.trim())
        return SAFE_URL_PROTOCOLS.has(parsed.protocol)
    } catch {
        return false
    }
}

const INLINE_TOKEN_SOURCE =
    '(`[^`\\n]+`|\\[([^\\]\\n]+)\\]\\(([^)\\s]+)\\)|\\*\\*([^*\\n]+)\\*\\*|~~([^~\\n]+)~~|\\*([^*\\n]+)\\*)'
const MAX_INLINE_DEPTH = 6

const renderInline = (text: string, keyPrefix: string, inLink = false, depth = 0): ReactNode[] => {
    if (depth >= MAX_INLINE_DEPTH) return [text]

    const tokenRe = new RegExp(INLINE_TOKEN_SOURCE, 'g')
    const nodes: ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null
    let tokenIdx = 0

    while ((match = tokenRe.exec(text)) !== null) {
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index))
        }

        const full = match[0]
        const key = `${keyPrefix}-t${tokenIdx++}`

        if (full.startsWith('`') && full.endsWith('`')) {
            nodes.push(<code key={key}>{full.slice(1, -1)}</code>)
        } else if (match[2] !== undefined && match[3] !== undefined) {
            const label = match[2]
            const href = match[3]
            if (!inLink && isSafeHref(href)) {
                nodes.push(
                    <a key={key} href={href} target="_blank" rel="noopener noreferrer">
                        {renderInline(label, `${key}-a`, true, depth + 1)}
                    </a>
                )
            } else {
                nodes.push(...renderInline(label, `${key}-a`, inLink, depth + 1))
            }
        } else if (match[4] !== undefined) {
            nodes.push(<strong key={key}>{renderInline(match[4], `${key}-b`, inLink, depth + 1)}</strong>)
        } else if (match[5] !== undefined) {
            nodes.push(<del key={key}>{renderInline(match[5], `${key}-d`, inLink, depth + 1)}</del>)
        } else if (match[6] !== undefined) {
            nodes.push(<em key={key}>{renderInline(match[6], `${key}-i`, inLink, depth + 1)}</em>)
        } else {
            nodes.push(full)
        }

        lastIndex = match.index + full.length
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex))
    }

    return nodes
}

const renderLinesWithBreaks = (lines: string[], keyPrefix: string): ReactNode[] =>
    lines.map((line, idx) => (
        <Fragment key={`${keyPrefix}-l${idx}`}>
            {idx > 0 && <br />}
            {renderInline(line, `${keyPrefix}-l${idx}`)}
        </Fragment>
    ))

interface MarkdownTextProps {
    content: string
    className?: string
}

/**
 * 轻量且安全的 Markdown 渲染器（纯 React 元素构建，不使用 dangerouslySetInnerHTML）。
 * 支持标题（# / ## / ###）、加粗、斜体、删除线、行内代码、安全链接、引用与有序/无序列表。
 */
const MarkdownText = ({ content, className }: MarkdownTextProps) => {
    const lines = content.replace(/\r\n?/g, '\n').split('\n')
    const blocks: ReactNode[] = []
    let i = 0
    let blockIdx = 0

    while (i < lines.length) {
        const line = lines[i]
        const trimmed = line.trim()

        if (!trimmed) {
            i++
            continue
        }

        const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed)
        if (headingMatch) {
            const level = headingMatch[1].length
            const text = headingMatch[2]
            const key = `b-${blockIdx++}`
            if (level === 1) blocks.push(<h3 key={key}>{renderInline(text, key)}</h3>)
            else if (level === 2) blocks.push(<h4 key={key}>{renderInline(text, key)}</h4>)
            else blocks.push(<h5 key={key}>{renderInline(text, key)}</h5>)
            i++
            continue
        }

        if (/^>\s?/.test(trimmed)) {
            const quoteLines: string[] = []
            while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
                quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
                i++
            }
            const key = `b-${blockIdx++}`
            blocks.push(<blockquote key={key}>{renderLinesWithBreaks(quoteLines, key)}</blockquote>)
            continue
        }

        if (/^[-*]\s+/.test(trimmed)) {
            const items: string[] = []
            while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
                items.push(lines[i].trim().replace(/^[-*]\s+/, ''))
                i++
            }
            const key = `b-${blockIdx++}`
            blocks.push(
                <ul key={key}>
                    {items.map((item, idx) => (
                        <li key={`${key}-li${idx}`}>{renderInline(item, `${key}-li${idx}`)}</li>
                    ))}
                </ul>
            )
            continue
        }

        if (/^\d+\.\s+/.test(trimmed)) {
            const items: string[] = []
            while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
                items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
                i++
            }
            const key = `b-${blockIdx++}`
            blocks.push(
                <ol key={key}>
                    {items.map((item, idx) => (
                        <li key={`${key}-oli${idx}`}>{renderInline(item, `${key}-oli${idx}`)}</li>
                    ))}
                </ol>
            )
            continue
        }

        const paraLines: string[] = []
        while (
            i < lines.length &&
            lines[i].trim() !== '' &&
            !/^(#{1,3})\s+/.test(lines[i].trim()) &&
            !/^>\s?/.test(lines[i].trim()) &&
            !/^[-*]\s+/.test(lines[i].trim()) &&
            !/^\d+\.\s+/.test(lines[i].trim())
        ) {
            paraLines.push(lines[i])
            i++
        }
        const key = `b-${blockIdx++}`
        blocks.push(<p key={key}>{renderLinesWithBreaks(paraLines, key)}</p>)
    }

    return <MarkdownRoot className={className}>{blocks}</MarkdownRoot>
}

export default MarkdownText

const MarkdownRoot = styled.div`
    font-size: var(--font-size-small);
    color: var(--color-font-secondary);
    line-height: 1.65;
    word-break: break-word;

    > *:first-of-type {
        margin-top: 0;
    }

    > *:last-of-type {
        margin-bottom: 0;
    }

    p {
        margin: 0 0 8px 0;
    }

    h3,
    h4,
    h5 {
        margin: 10px 0 6px 0;
        color: var(--color-font-regular);
        font-weight: 600;
        line-height: 1.4;
    }

    h3 {
        font-size: 16px;
    }

    h4 {
        font-size: 15px;
    }

    h5 {
        font-size: 14px;
    }

    strong {
        font-weight: 600;
        color: var(--color-font-regular);
    }

    code {
        font-family: var(--font-family-monospace);
        font-size: 0.9em;
        padding: 1px 5px;
        border-radius: 4px;
        background-color: var(--color-card-secondary-bg);
        border: 1px solid var(--color-card-border);
        color: var(--color-font-regular);
    }

    a {
        color: var(--color-primary-700);
        text-decoration: underline;
        text-underline-offset: 2px;

        &:hover {
            color: var(--color-primary-hover);
        }
    }

    ul,
    ol {
        margin: 0 0 8px 0;
        padding-left: 20px;
    }

    li {
        margin: 2px 0;
    }

    blockquote {
        margin: 6px 0 8px 0;
        padding: 4px 12px;
        border-left: 3px solid var(--color-primary-200);
        background-color: var(--color-card-secondary-bg);
        border-radius: 0 6px 6px 0;
        color: var(--color-font-secondary);
    }
`
