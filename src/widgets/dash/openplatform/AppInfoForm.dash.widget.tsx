import styled from '@emotion/styled'
import { SUBJECT_TYPE_META } from '@maps/oauth.scope.map'
import { Input } from '@ui/Input.ui'
import ScopeSelector from '@widgets/dash/openplatform/ScopeSelector.dash.widget'
import { useState } from 'react'
import { FaAlignLeft, FaGlobe, FaImage, FaLink, FaTag, FaTrashCan } from 'react-icons/fa6'

interface AppInfoFormWidgetProps {
    mode: 'create' | 'edit'
    subjectType?: 'user' | 'profile'
    onSubjectTypeChange?: (v: 'user' | 'profile') => void
    name: string
    onNameChange: (v: string) => void
    desc: string
    onDescChange: (v: string) => void
    url: string
    onUrlChange: (v: string) => void
    icon: string
    onIconChange: (v: string) => void
    scopes?: string[]
    onScopesChange?: (v: string[]) => void
    pairwise?: boolean
    onPairwiseChange?: (v: boolean) => void
    callbackUrls?: string[]
    onCallbackUrlsChange?: (urls: string[]) => void
    disabled?: boolean
}

const AppInfoFormWidget = ({
    mode,
    subjectType,
    onSubjectTypeChange,
    name,
    onNameChange,
    desc,
    onDescChange,
    url,
    onUrlChange,
    icon,
    onIconChange,
    scopes,
    onScopesChange,
    pairwise,
    onPairwiseChange,
    callbackUrls,
    onCallbackUrlsChange,
    disabled = false
}: AppInfoFormWidgetProps) => {
    const [newCallbackUrl, setNewCallbackUrl] = useState('')

    const handleAddCallbackUrl = () => {
        const trimmed = newCallbackUrl.trim()
        if (!trimmed || !onCallbackUrlsChange) return
        try {
            new URL(trimmed)
        } catch {
            return
        }

        const current = callbackUrls ?? []
        if (current.includes(trimmed)) return
        if (current.length >= 20) return

        onCallbackUrlsChange([...current, trimmed])
        setNewCallbackUrl('')
    }

    const handleRemoveCallbackUrl = (idx: number) => {
        if (!onCallbackUrlsChange || !callbackUrls) return
        onCallbackUrlsChange(callbackUrls.filter((_, i) => i !== idx))
    }

    return (
        <FormBody>
            {mode === 'create' && subjectType !== undefined && onSubjectTypeChange && (
                <Section>
                    <SectionTitle>授权主体类型</SectionTitle>
                    <SubjectTypeGrid>
                        {(['profile', 'user'] as const).map((type) => {
                            const active = subjectType === type
                            const meta = SUBJECT_TYPE_META[type]
                            return (
                                <SubjectTypeCard
                                    key={type}
                                    type="button"
                                    $active={active}
                                    disabled={disabled}
                                    onClick={() => onSubjectTypeChange(type)}
                                >
                                    <SubjectTypeTitle>{meta.label}</SubjectTypeTitle>
                                    <SubjectTypeDesc>{meta.description}</SubjectTypeDesc>
                                </SubjectTypeCard>
                            )
                        })}
                    </SubjectTypeGrid>
                    <SubjectHint>授权主体类型在创建后不可变更。</SubjectHint>
                </Section>
            )}

            <Section>
                <SectionTitle>基本信息</SectionTitle>
                <FieldGroup>
                    <Field>
                        <FieldLabel>
                            <FaTag />
                            应用名称 <Required>*</Required>
                        </FieldLabel>
                        <Input
                            type="text"
                            value={name}
                            placeholder="例如：我的应用"
                            onChange={(e) => onNameChange(e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                    <Field>
                        <FieldLabel>
                            <FaAlignLeft />
                            应用描述 <Required>*</Required>
                        </FieldLabel>
                        <Input
                            type="text"
                            value={desc}
                            placeholder="简要描述你的应用用途"
                            onChange={(e) => onDescChange(e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                </FieldGroup>
            </Section>

            <Section>
                <SectionTitle>URL 配置</SectionTitle>
                <FieldGroup>
                    <Field>
                        <FieldLabel>
                            <FaGlobe />
                            应用 URL <Required>*</Required>
                        </FieldLabel>
                        <Input
                            type="url"
                            value={url}
                            placeholder="https://example.com"
                            onChange={(e) => onUrlChange(e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                    <Field>
                        <FieldLabel>
                            <FaImage />
                            图标 URL <Optional>可选</Optional>
                        </FieldLabel>
                        <Input
                            type="url"
                            value={icon}
                            placeholder="https://example.com/icon.png"
                            onChange={(e) => onIconChange(e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                    {onCallbackUrlsChange && (
                        <Field>
                            <FieldLabel>
                                <FaLink />
                                回调白名单 (Callback URLs) <Optional>最多 20 个</Optional>
                            </FieldLabel>
                            <CallbackDesc>
                                用于鉴权回调 redirect_uri 白名单校验，Ticket 生成时 redirect_url 必须匹配列表之一。
                            </CallbackDesc>
                            {callbackUrls && callbackUrls.length > 0 && (
                                <CallbackList>
                                    {callbackUrls.map((cbUrl, idx) => (
                                        <CallbackItem key={idx}>
                                            <span className="cb-url">{cbUrl}</span>
                                            <RemoveBtn
                                                type="button"
                                                onClick={() => handleRemoveCallbackUrl(idx)}
                                                disabled={disabled}
                                                title="移除此回调"
                                            >
                                                <FaTrashCan />
                                            </RemoveBtn>
                                        </CallbackItem>
                                    ))}
                                </CallbackList>
                            )}
                            {(!callbackUrls || callbackUrls.length < 20) && (
                                <AddCallbackRow>
                                    <Input
                                        type="url"
                                        value={newCallbackUrl}
                                        placeholder="https://example.com/callback"
                                        onChange={(e) => setNewCallbackUrl(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault()
                                                handleAddCallbackUrl()
                                            }
                                        }}
                                        disabled={disabled}
                                    />
                                    <AddBtn
                                        type="button"
                                        onClick={handleAddCallbackUrl}
                                        disabled={disabled || !newCallbackUrl.trim()}
                                    >
                                        添加
                                    </AddBtn>
                                </AddCallbackRow>
                            )}
                        </Field>
                    )}
                </FieldGroup>
            </Section>

            {scopes !== undefined && onScopesChange && (
                <Section>
                    <SectionTitle>权限范围</SectionTitle>
                    <ScopeSelector value={scopes} onChange={onScopesChange} disabled={disabled} />
                    {mode === 'edit' && (
                        <ScopeWarning>注意：修改权限范围将自动撤销该应用已有的全部用户授权。</ScopeWarning>
                    )}
                </Section>
            )}

            {mode === 'create' && pairwise !== undefined && onPairwiseChange && (
                <Section>
                    <SectionTitle>高级选项</SectionTitle>
                    <PairwiseCard>
                        <PairwiseLabel>
                            <PairwiseCheckbox
                                type="checkbox"
                                checked={pairwise}
                                onChange={(e) => onPairwiseChange(e.target.checked)}
                                disabled={disabled}
                            />
                            <PairwiseText>
                                <PairwiseTitle>启用 Pairwise 标识</PairwiseTitle>
                                <PairwiseDesc>
                                    不同应用将使用不同的匿名标识，保护用户隐私。创建后不可变更。
                                </PairwiseDesc>
                            </PairwiseText>
                        </PairwiseLabel>
                    </PairwiseCard>
                </Section>
            )}
        </FormBody>
    )
}

export default AppInfoFormWidget

// ============================================================
// Styled Components
// ============================================================

const FormBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 22px;
`

const Section = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
`

const SectionTitle = styled.h4`
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    color: var(--color-font-secondary);
    text-transform: uppercase;
    letter-spacing: 0.6px;
    display: flex;
    align-items: center;
    gap: 10px;

    &::after {
        content: '';
        flex: 1;
        height: 1px;
        background-color: var(--color-divider, rgba(0, 0, 0, 0.06));
    }
`

const FieldGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`

const Field = styled.div`
    display: flex;
    flex-direction: column;
    gap: 7px;
`

const FieldLabel = styled.label`
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 500;
    color: var(--color-font-regular);
    line-height: 1.4;

    svg {
        width: 13px;
        height: 13px;
        color: var(--color-font-secondary);
        opacity: 0.85;
    }
`

const Required = styled.span`
    color: var(--color-danger);
    font-size: 13px;
    margin-left: 2px;
    font-weight: bold;
`

const Optional = styled.span`
    color: var(--color-font-secondary);
    font-size: 12px;
    font-weight: normal;
    margin-left: 4px;
`

const CallbackDesc = styled.p`
    margin: 0 0 6px 0;
    font-size: 12.5px;
    color: var(--color-font-secondary);
    line-height: 1.5;
`

const CallbackList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 6px;
`

const CallbackItem = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 7px 12px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-label-border);
    border-radius: 8px;
    font-size: 12.5px;
    font-family: var(--font-family-monospace);
    color: var(--color-font-regular);

    .cb-url {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        word-break: break-all;
    }
`

const RemoveBtn = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: var(--color-font-secondary);
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    transition: all 0.2s ease;
    flex-shrink: 0;
    margin-left: 8px;

    &:hover {
        color: var(--color-danger);
        background-color: rgba(239, 68, 68, 0.1);
    }
`

const AddCallbackRow = styled.div`
    display: flex;
    gap: 10px;
    align-items: center;
`

const AddBtn = styled.button`
    height: 40px;
    padding: 0 16px;
    font-size: 13.5px;
    font-weight: 500;
    border-radius: 8px;
    border: 1px solid var(--color-primary-500);
    background-color: rgba(235, 115, 66, 0.08);
    color: var(--color-primary-500);
    cursor: pointer;
    flex-shrink: 0;
    transition: all 0.2s ease;
    display: inline-flex;
    align-items: center;
    justify-content: center;

    &:hover:not(:disabled) {
        background-color: var(--color-primary-500);
        color: #fff;
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        border-color: var(--color-label-border);
        background-color: var(--color-card-secondary-bg);
        color: var(--color-font-secondary);
    }
`

const PairwiseCard = styled.div`
    padding: 14px 16px;
    border-radius: 8px;
    border: 1px solid var(--color-label-border);
    background-color: var(--color-card-secondary-bg);
`

const PairwiseLabel = styled.label`
    display: flex;
    align-items: flex-start;
    gap: 12px;
    cursor: pointer;
    user-select: none;
`

const PairwiseCheckbox = styled.input`
    width: 18px;
    height: 18px;
    margin-top: 2px;
    accent-color: var(--color-primary-500);
    cursor: pointer;
    flex-shrink: 0;
`

const PairwiseText = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
`

const PairwiseTitle = styled.span`
    font-size: 13.5px;
    font-weight: 500;
    color: var(--color-font-regular);
`

const PairwiseDesc = styled.span`
    font-size: 12px;
    color: var(--color-font-secondary);
    line-height: 1.5;
`

const SubjectTypeGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;

    @media (max-width: 520px) {
        grid-template-columns: 1fr;
    }
`

const SubjectTypeCard = styled.button<{ $active: boolean }>`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 4px;
    padding: 12px;
    border-radius: 8px;
    cursor: pointer;
    background-color: ${(p) => (p.$active ? 'var(--color-primary-selected)' : 'var(--color-card-secondary-bg)')};
    border: 1.5px solid ${(p) => (p.$active ? 'var(--color-primary-500)' : 'var(--color-label-border)')};
    transition: all 0.15s ease;

    &:hover:not(:disabled) {
        border-color: var(--color-primary-500);
    }

    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`

const SubjectTypeTitle = styled.span`
    font-size: 13.5px;
    font-weight: 600;
    color: var(--color-font-regular);
`

const SubjectTypeDesc = styled.span`
    font-size: 12px;
    color: var(--color-font-secondary);
    line-height: 1.45;
`

const SubjectHint = styled.span`
    font-size: 12px;
    color: var(--color-font-secondary);
`

const ScopeWarning = styled.span`
    font-size: 12px;
    color: var(--color-danger);
`
