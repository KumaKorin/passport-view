import styled from '@emotion/styled'
import { OAUTH_SCOPE_OPTIONS, resolveOAuthScopeMutex } from '@maps/oauth.scope.map'
import { useEffect, useRef, useState } from 'react'
import { FaCheck, FaChevronDown } from 'react-icons/fa6'

interface ScopeSelectorProps {
    value: string[]
    onChange: (scopes: string[]) => void
    disabled?: boolean
}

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
        onChange(resolveOAuthScopeMutex(value, scope))
    }

    const levelOptions = OAUTH_SCOPE_OPTIONS.filter((opt) => opt.category === 'level')
    const extensionOptions = OAUTH_SCOPE_OPTIONS.filter((opt) => opt.category === 'extension')
    const displayText = value.length > 0 ? value.join(', ') : '选择权限范围...'

    const renderGroup = (title: string, options: typeof OAUTH_SCOPE_OPTIONS) => (
        <GroupBlock key={title}>
            <GroupTitle>{title}</GroupTitle>
            {options.map((opt) => {
                const checked = value.includes(opt.value)
                return (
                    <DropdownItem
                        key={opt.value}
                        $checked={checked}
                        $disabled={disabled}
                        onClick={() => !disabled && toggle(opt.value)}
                    >
                        <Checkbox $checked={checked}>{checked && <FaCheck />}</Checkbox>
                        <ItemLabel>
                            <ItemTitleRow>
                                <code>{opt.value}</code>
                                {opt.sensitivity === 'high' && <SensitivityTag className="high">高敏</SensitivityTag>}
                                {opt.sensitivity === 'medium' && opt.category === 'extension' && (
                                    <SensitivityTag className="medium">敏感</SensitivityTag>
                                )}
                            </ItemTitleRow>
                            <span>{opt.description}</span>
                        </ItemLabel>
                    </DropdownItem>
                )
            })}
        </GroupBlock>
    )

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
                    {renderGroup('基础身份权限（单选）', levelOptions)}
                    {renderGroup('按需敏感扩展（可多选）', extensionOptions)}
                </Dropdown>
            )}
        </Wrapper>
    )
}

export default ScopeSelector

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
    padding: 6px;
    max-height: 290px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
`

const GroupBlock = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
`

const GroupTitle = styled.div`
    font-size: var(--font-size-xsmall);
    font-weight: 600;
    color: var(--color-font-secondary);
    padding: 4px 10px 2px;
`

const DropdownItem = styled.div<{ $checked: boolean; $disabled: boolean }>`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    cursor: ${(p) => (p.$disabled ? 'not-allowed' : 'pointer')};
    opacity: ${(p) => (p.$disabled ? 0.45 : 1)};
    background-color: ${(p) => (p.$checked ? 'var(--color-primary-selected)' : 'transparent')};
    transition: background-color 0.15s;

    &:hover {
        background-color: ${(p) =>
            p.$disabled ? 'transparent' : p.$checked ? 'var(--color-primary-selected)' : 'var(--color-label-bg)'};
    }
`

const Checkbox = styled.span<{ $checked: boolean }>`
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

    span {
        font-size: var(--font-size-xsmall);
        line-height: 1.4;
        color: var(--color-font-secondary);
    }
`

const ItemTitleRow = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;

    code {
        font-size: var(--font-size-xsmall);
        font-family: var(--font-family-monospace);
        color: var(--color-font-regular);
    }
`

const SensitivityTag = styled.span`
    display: inline-flex;
    align-items: center;
    font-size: var(--font-size-xsmall);
    line-height: 1.4;
    padding: 1px 6px;
    border-radius: 6px;
    font-weight: 500;

    &.medium {
        color: var(--color-font-emphasis) !important;
        background-color: var(--color-primary-light);
    }

    &.high {
        color: var(--color-danger) !important;
        background-color: var(--color-danger-bg);
    }
`
