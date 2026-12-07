import { buildPageList, type EntityStatus, formatNumber, STATUS_META } from '@admin/utils/format'
import styled from '@emotion/styled'
import { AnimatePresence, motion } from 'framer-motion'
import { type ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'

/* ============================================================
   Status Dot Indicator
   ============================================================ */

export const StatusIndicator = ({
    status,
    reason,
    size = 13
}: {
    status: EntityStatus
    reason?: string | null
    size?: number
}) => {
    const meta = STATUS_META[status] ?? STATUS_META.active
    return (
        <StatusRow>
            <StatusBadge $color={meta.color} $size={size}>
                <Dot $color={meta.dotColor} />
                <span>{meta.label}</span>
            </StatusBadge>
            {reason ? <ReasonText title={reason}>{reason}</ReasonText> : null}
        </StatusRow>
    )
}

const StatusRow = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    max-width: 100%;
`

const StatusBadge = styled.span<{ $color: string; $size: number }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: ${(p) => p.$color};
    font-size: ${(p) => p.$size}px;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
`

const Dot = styled.span<{ $color: string }>`
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: ${(p) => p.$color};
    flex-shrink: 0;
`

const ReasonText = styled.span`
    font-size: 12px;
    color: #8a8a93;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

/* ============================================================
   Slide-in Right Drawer (matching Figma Overlays)
   ============================================================ */

export interface AdminDrawerProps {
    open: boolean
    onClose: () => void
    width?: number
    children: ReactNode
}

export const AdminDrawer = ({ open, onClose, width = 520, children }: AdminDrawerProps) => {
    useEffect(() => {
        if (!open) return
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
    }, [open, onClose])

    return createPortal(
        <AnimatePresence>
            {open && (
                <DrawerBackdrop
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) onClose()
                    }}
                >
                    <DrawerSheet
                        $width={width}
                        initial={{ x: 40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 40, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        {children}
                    </DrawerSheet>
                </DrawerBackdrop>
            )}
        </AnimatePresence>,
        document.body
    )
}

const DrawerBackdrop = styled(motion.div)`
    position: fixed;
    inset: 0;
    z-index: 1100;
    background: rgba(15, 23, 42, 0.36);
    backdrop-filter: blur(3px);
    display: flex;
    justify-content: flex-end;
    padding: 16px;
    box-sizing: border-box;

    @media (max-width: 640px) {
        padding: 0;
    }
`

const DrawerSheet = styled(motion.div)<{ $width: number }>`
    width: min(${(p) => p.$width}px, 100%);
    height: 100%;
    background: #ffffff;
    border-radius: 12px;
    box-shadow: 0 20px 48px rgba(0, 0, 0, 0.14);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 26px 28px 24px;
    box-sizing: border-box;

    @media (max-width: 640px) {
        border-radius: 0;
        padding: 20px;
    }
`

/* ============================================================
   Pagination Bar (matching Figma Pagination)
   ============================================================ */

export interface AdminPaginationProps {
    total: number
    offset: number
    limit: number
    onChangeOffset: (nextOffset: number) => void
}

export const AdminPagination = ({ total, offset, limit, onChangeOffset }: AdminPaginationProps) => {
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const currentPage = Math.min(totalPages, Math.floor(offset / limit) + 1)
    const rangeStart = total === 0 ? 0 : offset + 1
    const rangeEnd = Math.min(total, offset + limit)
    const pages = buildPageList(currentPage, totalPages)

    const goTo = (page: number) => {
        const clamped = Math.max(1, Math.min(totalPages, page))
        onChangeOffset((clamped - 1) * limit)
    }

    return (
        <PaginationBar>
            <PaginationRange>
                {rangeStart} – {rangeEnd} / {formatNumber(total)}
            </PaginationRange>
            <PaginationControls>
                <PageTextBtn type="button" disabled={currentPage <= 1} onClick={() => goTo(currentPage - 1)}>
                    上一页
                </PageTextBtn>
                {pages.map((item, idx) =>
                    item === 'ellipsis' ? (
                        <PageEllipsis key={`ellipsis-${idx}`}>…</PageEllipsis>
                    ) : (
                        <PageNumBtn key={item} type="button" $active={item === currentPage} onClick={() => goTo(item)}>
                            {item}
                        </PageNumBtn>
                    )
                )}
                <PageTextBtn type="button" disabled={currentPage >= totalPages} onClick={() => goTo(currentPage + 1)}>
                    下一页
                </PageTextBtn>
            </PaginationControls>
        </PaginationBar>
    )
}

const PaginationBar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 24px;
    width: 100%;
    box-sizing: border-box;
    flex-wrap: wrap;
    gap: 12px;
`

const PaginationRange = styled.span`
    font-size: 12px;
    color: #8a8a93;
`

const PaginationControls = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 13px;
`

const PageTextBtn = styled.button`
    border: none;
    background: none;
    padding: 2px 4px;
    font-size: 13px;
    font-weight: 500;
    color: #3f3f46;
    cursor: pointer;
    transition: color 0.15s ease;

    &:hover:not(:disabled) {
        color: #ea6c24;
    }

    &:disabled {
        color: #dcdce1;
        cursor: not-allowed;
        font-weight: 400;
    }
`

const PageNumBtn = styled.button<{ $active: boolean }>`
    border: none;
    background: none;
    padding: 2px 4px;
    font-size: 13px;
    font-weight: ${(p) => (p.$active ? 700 : 400)};
    color: ${(p) => (p.$active ? '#242428' : '#6c6c75')};
    cursor: pointer;
    transition: color 0.15s ease;

    &:hover {
        color: #ea6c24;
    }
`

const PageEllipsis = styled.span`
    color: #8a8a93;
    user-select: none;
`

/* ============================================================
   Shared Styled Building Blocks
   ============================================================ */

export const SurfaceCard = styled.div`
    background: #ffffff;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    width: 100%;
    box-sizing: border-box;
`

export const Hairline = styled.div`
    height: 1px;
    width: 100%;
    background: #ededf0;
    flex-shrink: 0;
`

export const FilterInputWrap = styled.div<{ $width?: string }>`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 34px;
    padding: 0 12px;
    background: #f7f7f9;
    border-radius: 8px;
    border: 1px solid transparent;
    width: ${(p) => p.$width ?? '240px'};
    box-sizing: border-box;
    transition:
        border-color 0.15s ease,
        background-color 0.15s ease;

    &:focus-within {
        border-color: #dcdce1;
        background: #ffffff;
    }

    svg {
        color: #8a8a93;
        flex-shrink: 0;
        font-size: 14px;
    }

    input {
        border: none;
        outline: none;
        background: transparent;
        width: 100%;
        font-size: 13px;
        color: #242428;

        &::placeholder {
            color: #8a8a93;
        }
    }
`

export const FilterSelect = styled.select`
    height: 34px;
    padding: 0 12px;
    background: #f7f7f9;
    border: 1px solid transparent;
    border-radius: 8px;
    font-size: 13px;
    color: #3f3f46;
    cursor: pointer;
    outline: none;
    transition:
        border-color 0.15s ease,
        background-color 0.15s ease;

    &:hover,
    &:focus {
        border-color: #dcdce1;
        background: #ffffff;
    }
`

export const CheckboxLabel = styled.label`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #6c6c75;
    cursor: pointer;
    user-select: none;
    padding-left: 4px;

    input[type='checkbox'] {
        width: 14px;
        height: 14px;
        accent-color: #ea6c24;
        cursor: pointer;
        margin: 0;
    }
`

export const Pill = styled.span<{ $tone?: 'neutral' | 'danger' | 'success' | 'warning' }>`
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 500;
    white-space: nowrap;

    ${({ $tone = 'neutral' }) => {
        switch ($tone) {
            case 'danger':
                return 'background: rgba(239, 68, 68, 0.12); color: #dc2626;'
            case 'success':
                return 'background: rgba(16, 185, 129, 0.12); color: #0a8b60;'
            case 'warning':
                return 'background: rgba(245, 158, 11, 0.14); color: #b0590a;'
            default:
                return 'background: #f1f1f4; color: #3f3f46;'
        }
    }}
`

export const DrawerCloseBtn = styled.button`
    border: none;
    background: transparent;
    color: #8a8a93;
    font-size: 16px;
    line-height: 1;
    cursor: pointer;
    padding: 6px 8px;
    border-radius: 6px;
    transition: all 0.15s ease;

    &:hover {
        background: #f4f4f5;
        color: #242428;
    }
`

export const CompactBtn = styled.button<{ $variant?: 'outline' | 'primary' | 'dangerSoft' | 'dangerText' }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;

    ${({ $variant = 'outline' }) => {
        switch ($variant) {
            case 'primary':
                return `
                    padding: 7px 18px;
                    background: #ea6c24;
                    color: #ffffff;
                    border: 1px solid transparent;
                    &:hover:not(:disabled) { background: #d85d17; }
                `
            case 'dangerSoft':
                return `
                    padding: 7px 14px;
                    background: rgba(239, 68, 68, 0.1);
                    color: #d12a2a;
                    border: 1px solid transparent;
                    &:hover:not(:disabled) { background: rgba(239, 68, 68, 0.18); }
                `
            case 'dangerText':
                return `
                    padding: 7px 4px;
                    background: transparent;
                    color: #d12a2a;
                    border: 1px solid transparent;
                    &:hover:not(:disabled) { opacity: 0.78; }
                `
            default:
                return `
                    padding: 7px 14px;
                    background: #ffffff;
                    color: #3f3f46;
                    border: 1px solid #dcdce1;
                    &:hover:not(:disabled) { background: #f7f7f9; border-color: #c4c4cc; }
                `
        }
    }}

    &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }
`

export const EmptyStateBox = styled.div`
    padding: 56px 24px;
    text-align: center;
    color: #8a8a93;
    font-size: 13px;
`
