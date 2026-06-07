import styled from '@emotion/styled'
import { useEffect, useRef, useState } from 'react'
import { FaCheck, FaChevronDown } from 'react-icons/fa6'

// ---- Scope definitions & mutual exclusion rules ----

interface ScopeOption {
    value: string
    label: string
    description: string
}

const SCOPE_OPTIONS: ScopeOption[] = [
    { value: 'passport:profile:basic', label: 'passport:profile:basic', description: '读取基础身份信息' },
    { value: 'passport:profile:full', label: 'passport:profile:full', description: '读取完整身份信息' },
    { value: 'passport:user:basic', label: 'passport:user:basic', description: '读取基础用户信息' },
    { value: 'passport:user:full', label: 'passport:user:full', description: '读取完整用户信息' },
    { value: 'passport:basic', label: 'passport:basic', description: '基础通行证权限' },
    { value: 'passport:full', label: 'passport:full', description: '完整通行证权限（与所有其他权限互斥）' }
]

const resolveMutex = (selected: string[]): string[] => {
    let result = [...selected]

    // passport:full kills everything else
    if (result.includes('passport:full')) {
        return ['passport:full']
    }

    // passport:basic kills profile:basic and user:basic
    if (result.includes('passport:basic')) {
        result = result.filter((s) => s !== 'passport:profile:basic' && s !== 'passport:user:basic')
    }

    // If any of profile:basic or user:basic is selected, remove passport:basic
    if (result.includes('passport:profile:basic') || result.includes('passport:user:basic')) {
        result = result.filter((s) => s !== 'passport:basic')
    }

    return result
}

// ---- Props ----

interface ScopeSelectorProps {
    value: string[]
    onChange: (scopes: string[]) => void
    disabled?: boolean
}

// ---- Component ----

const ScopeSelector = ({ value, onChange, disabled = false }: ScopeSelectorProps) => {
    const [open, setOpen] = useState(false)
    const wrapperRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    const toggle = (scope: string) => {
        const next = value.includes(scope) ? value.filter((s) => s !== scope) : [...value, scope]
        onChange(resolveMutex(next))
    }

    const displayText = value.length > 0 ? value.join(', ') : '选择权限范围...'

    return (
        <Wrapper ref={wrapperRef}>
            <Trigger type="button" onClick={() => !disabled && setOpen((p) => !p)} disabled={disabled} $open={open}>
                <TriggerText>{displayText}</TriggerText>
                <Chevron $open={open}>
                    <FaChevronDown />
                </Chevron>
            </Trigger>
            {open && (
                <Dropdown>
                    {SCOPE_OPTIONS.map((opt) => {
                        const checked = value.includes(opt.value)
                        // Determine if this scope is disabled due to mutex
                        const hasFull = value.includes('passport:full')
                        const hasBasic = value.includes('passport:basic')
                        const isProfileOrUserBasic =
                            opt.value === 'passport:profile:basic' || opt.value === 'passport:user:basic'

                        let itemDisabled = false
                        if (hasFull && opt.value !== 'passport:full') itemDisabled = true
                        if (hasBasic && isProfileOrUserBasic) itemDisabled = true
                        if (
                            (opt.value === 'passport:basic' && value.includes('passport:profile:basic')) ||
                            (opt.value === 'passport:basic' && value.includes('passport:user:basic'))
                        )
                            itemDisabled = true

                        return (
                            <DropdownItem
                                key={opt.value}
                                $checked={checked}
                                $disabled={itemDisabled}
                                onClick={() => !itemDisabled && !disabled && toggle(opt.value)}
                            >
                                <Checkbox $checked={checked} $disabled={itemDisabled}>
                                    {checked && <FaCheck />}
                                </Checkbox>
                                <ItemLabel>
                                    <code>{opt.label}</code>
                                    <span>{opt.description}</span>
                                </ItemLabel>
                            </DropdownItem>
                        )
                    })}
                </Dropdown>
            )}
        </Wrapper>
    )
}

export default ScopeSelector

// ============================================================
// Styled Components
// ============================================================

const Wrapper = styled.div`
    position: relative;
    width: 100%;
`

const Trigger = styled.button<{ $open: boolean }>`
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid ${(p) => (p.$open ? 'var(--color-input-border-hover)' : 'var(--color-input-border)')};
    background-color: var(--color-input-bg);
    color: var(--color-input-text);
    font-size: var(--font-size-small);
    cursor: pointer;
    transition: all 0.2s;

    &:hover:not(:disabled) {
        border: 1.2px solid var(--color-input-border-hover);
    }

    &:disabled {
        cursor: not-allowed;
        opacity: 0.6;
    }
`

const TriggerText = styled.span`
    flex: 1;
    text-align: left;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-family-monospace);
    font-size: var(--font-size-xsmall);
`

const Chevron = styled.span<{ $open: boolean }>`
    display: flex;
    align-items: center;
    transition: transform 0.2s;
    transform: ${(p) => (p.$open ? 'rotate(180deg)' : 'rotate(0)')};
    color: var(--color-font-secondary);

    svg {
        width: 12px;
        height: 12px;
    }
`

const Dropdown = styled.div`
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    z-index: 200;
    background-color: var(--color-card-bg);
    border: 1px solid var(--color-label-border);
    border-radius: 10px;
    box-shadow: 0 8px 24px var(--color-shadow);
    padding: 4px;
    max-height: 280px;
    overflow-y: auto;
`

const DropdownItem = styled.div<{ $checked: boolean; $disabled: boolean }>`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    cursor: ${(p) => (p.$disabled ? 'not-allowed' : 'pointer')};
    opacity: ${(p) => (p.$disabled ? 0.4 : 1)};
    background-color: ${(p) => (p.$checked ? 'var(--color-primary-selected)' : 'transparent')};
    transition: background-color 0.15s;

    &:hover {
        background-color: ${(p) =>
            p.$disabled ? 'transparent' : p.$checked ? 'var(--color-primary-selected)' : 'var(--color-label-bg)'};
    }
`

const Checkbox = styled.span<{ $checked: boolean; $disabled: boolean }>`
    width: 18px;
    height: 18px;
    border-radius: 4px;
    border: 1.5px solid ${(p) => (p.$checked ? 'var(--color-primary-500)' : 'var(--color-label-border)')};
    background-color: ${(p) => (p.$checked ? 'var(--color-primary-500)' : 'transparent')};
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    svg {
        width: 10px;
        height: 10px;
        color: var(--color-l-base-0);
    }
`

const ItemLabel = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    code {
        font-size: var(--font-size-xsmall);
        font-family: var(--font-family-monospace);
        color: var(--color-font-regular);
    }

    span {
        font-size: var(--font-size-2xsmall);
        color: var(--color-font-secondary);
    }
`
