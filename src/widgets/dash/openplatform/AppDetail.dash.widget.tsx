import styled from '@emotion/styled'
import type { AppItem } from '@schema/api/app/response.schema'
import { useToast } from '@ui/Toast.ui'
import { useCallback, useRef, useState } from 'react'
import {
    FaAlignLeft,
    FaArrowUpRightFromSquare,
    FaBoxesStacked,
    FaCalendarPlus,
    FaCheck,
    FaClockRotateLeft,
    FaCode,
    FaCopy,
    FaGlobe,
    FaImage,
    FaLink,
    FaRegCopy,
    FaShieldHalved,
    FaSliders,
    FaTag
} from 'react-icons/fa6'

interface AppDetailWidgetProps {
    app: AppItem
}

const normalizeStatus = (status: string): 'active' | 'inactive' | 'suspended' => {
    const lower = status.toLowerCase()
    if (lower === 'active' || lower === 'inactive' || lower === 'suspended') return lower
    return 'inactive'
}

const statusLabelMap: Record<'active' | 'inactive' | 'suspended', string> = {
    active: '正常',
    inactive: '停用',
    suspended: '已暂停'
}

const SCOPE_DESC_MAP: Record<string, string> = {
    'passport:profile:basic': '读取基础身份信息',
    'passport:profile:full': '读取完整身份信息',
    'passport:user:basic': '读取基础用户信息',
    'passport:user:full': '读取完整用户信息',
    'passport:basic': '基础通行证权限',
    'passport:full': '完整通行证权限'
}

const formatDate = (value: Date | string | null | undefined): string => {
    if (!value) return '-'
    const date = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(date.getTime())) return '-'

    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    })
}

const AppDetailWidget = ({ app }: AppDetailWidgetProps) => {
    const { showToast } = useToast()
    const [copiedId, setCopiedId] = useState(false)
    const [copiedUrlIdx, setCopiedUrlIdx] = useState<number | null>(null)
    const timerRef = useRef<number | null>(null)

    const handleCopyId = useCallback(() => {
        navigator.clipboard.writeText(app.id)
        showToast('App ID 已复制', { type: 'info' })
        setCopiedId(true)
        if (timerRef.current !== null) window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setCopiedId(false), 1600)
    }, [app.id, showToast])

    const handleCopyUrl = useCallback(
        (url: string, idx: number) => {
            navigator.clipboard.writeText(url)
            showToast('回调地址已复制', { type: 'info' })
            setCopiedUrlIdx(idx)
            setTimeout(() => setCopiedUrlIdx(null), 1600)
        },
        [showToast]
    )

    return (
        <DetailBody>
            {/* ---- Header Overview Card ---- */}
            <HeaderOverviewCard>
                <IconWrapper>{app.app_icon ? <img src={app.app_icon} alt={app.name} /> : <FaCode />}</IconWrapper>
                <HeaderMeta>
                    <TitleRow>
                        <AppName>{app.name}</AppName>
                        <StatusBadge className={normalizeStatus(app.status)}>
                            {statusLabelMap[normalizeStatus(app.status)]}
                        </StatusBadge>
                    </TitleRow>
                    <AppIdChip
                        type="button"
                        onClick={handleCopyId}
                        title={`点击复制 App ID: ${app.id}`}
                        className={copiedId ? 'copied' : ''}
                    >
                        <span className="id-label">App ID:</span>
                        <span className="id-val">{app.id}</span>
                        {copiedId ? <FaCheck className="copy-icon check" /> : <FaRegCopy className="copy-icon" />}
                    </AppIdChip>
                </HeaderMeta>
            </HeaderOverviewCard>

            {/* ---- Section 1: 基本信息 ---- */}
            <Section>
                <SectionTitle>基本信息</SectionTitle>
                <FieldGroup>
                    <Field>
                        <FieldLabel>
                            <FaTag />
                            应用名称
                        </FieldLabel>
                        <ValueCard>{app.name}</ValueCard>
                    </Field>
                    <Field>
                        <FieldLabel>
                            <FaAlignLeft />
                            应用描述
                        </FieldLabel>
                        <ValueCard className={!app.description ? 'muted' : ''}>
                            {app.description || '暂无描述'}
                        </ValueCard>
                    </Field>
                    {app.app_icon && (
                        <Field>
                            <FieldLabel>
                                <FaImage />
                                图标 URL
                            </FieldLabel>
                            <IconUrlRow>
                                <ValueCard className="monospace flex-1">{app.app_icon}</ValueCard>
                                <IconThumbnail src={app.app_icon} alt="图标预览" />
                            </IconUrlRow>
                        </Field>
                    )}
                </FieldGroup>
            </Section>

            {/* ---- Section 2: URL 配置 ---- */}
            <Section>
                <SectionTitle>URL 配置</SectionTitle>
                <FieldGroup>
                    <Field>
                        <FieldLabel>
                            <FaGlobe />
                            应用 URL
                        </FieldLabel>
                        {app.app_url ? (
                            <UrlValueCard
                                href={app.app_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="在新窗口中打开应用主页"
                            >
                                <span className="url-text">{app.app_url}</span>
                                <FaArrowUpRightFromSquare className="link-icon" />
                            </UrlValueCard>
                        ) : (
                            <ValueCard className="muted">-</ValueCard>
                        )}
                    </Field>
                    <Field>
                        <FieldLabel>
                            <FaLink />
                            回调白名单 (Callback URLs)
                        </FieldLabel>
                        <CallbackDesc>
                            用于鉴权回调 redirect_uri 白名单校验，Ticket 生成时 redirect_url 必须匹配列表之一。
                        </CallbackDesc>
                        {app.callback_urls && app.callback_urls.length > 0 ? (
                            <CallbackList>
                                {app.callback_urls.map((cbUrl, idx) => (
                                    <CallbackItem key={idx}>
                                        <span className="cb-url">{cbUrl}</span>
                                        <CopyBtn
                                            type="button"
                                            onClick={() => handleCopyUrl(cbUrl, idx)}
                                            title="复制回调地址"
                                        >
                                            {copiedUrlIdx === idx ? (
                                                <FaCheck style={{ color: '#16a34a' }} />
                                            ) : (
                                                <FaCopy />
                                            )}
                                        </CopyBtn>
                                    </CallbackItem>
                                ))}
                            </CallbackList>
                        ) : (
                            <ValueCard className="muted">未配置回调白名单</ValueCard>
                        )}
                    </Field>
                </FieldGroup>
            </Section>

            {/* ---- Section 3: 权限范围 ---- */}
            <Section>
                <SectionTitle>权限范围</SectionTitle>
                <Field>
                    <FieldLabel>
                        <FaShieldHalved />
                        权限范围 (Scopes)
                    </FieldLabel>
                    {app.scopes && app.scopes.length > 0 ? (
                        <ScopeGroup>
                            {app.scopes.map((scope) => (
                                <ScopeChip key={scope}>
                                    <span className="scope-name">{scope}</span>
                                    {SCOPE_DESC_MAP[scope] && (
                                        <span className="scope-desc">{SCOPE_DESC_MAP[scope]}</span>
                                    )}
                                </ScopeChip>
                            ))}
                        </ScopeGroup>
                    ) : (
                        <ValueCard className="muted">未配置权限范围</ValueCard>
                    )}
                </Field>
            </Section>

            {/* ---- Section 4: 高级选项 ---- */}
            <Section>
                <SectionTitle>高级选项</SectionTitle>
                <FieldGroup>
                    <Field>
                        <FieldLabel>
                            <FaSliders />
                            Pairwise 匿名标识
                        </FieldLabel>
                        <OptionCard>
                            <OptionTitle>
                                {app.pairwise === true ? '已启用 Pairwise 标识' : '未启用 Pairwise 标识'}
                            </OptionTitle>
                            <OptionDesc>
                                {app.pairwise === true
                                    ? '该应用使用独立的匿名标识，有效隔绝不同应用间的用户身份追踪，保护隐私。'
                                    : '该应用使用通用用户标识。'}
                            </OptionDesc>
                        </OptionCard>
                    </Field>
                    <Field>
                        <FieldLabel>
                            <FaBoxesStacked />
                            应用类型
                        </FieldLabel>
                        <ValueCard>{app.is_internal ? '内置应用 (Internal)' : '第三方接入应用 (External)'}</ValueCard>
                    </Field>
                </FieldGroup>
            </Section>

            {/* ---- Section 5: 时间信息 ---- */}
            <Section>
                <SectionTitle>时间信息</SectionTitle>
                <TwoColGrid>
                    <Field>
                        <FieldLabel>
                            <FaCalendarPlus />
                            创建时间
                        </FieldLabel>
                        <ValueCard className="monospace">{formatDate(app.created_at)}</ValueCard>
                    </Field>
                    <Field>
                        <FieldLabel>
                            <FaClockRotateLeft />
                            最后更新时间
                        </FieldLabel>
                        <ValueCard className="monospace">{formatDate(app.updated_at)}</ValueCard>
                    </Field>
                </TwoColGrid>
            </Section>
        </DetailBody>
    )
}

export default AppDetailWidget

// ============================================================
// Styled Components
// ============================================================

const DetailBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 22px;
`

const HeaderOverviewCard = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 16px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
    border-radius: 10px;
`

const IconWrapper = styled.div`
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--color-appicon-bg), var(--color-card-bg));
    border: 1px solid var(--color-appicon-border);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;

    svg {
        width: 22px;
        height: 22px;
        color: var(--color-font-secondary);
    }

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`

const HeaderMeta = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    flex: 1;
`

const TitleRow = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
`

const AppName = styled.h3`
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--color-font-regular);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const StatusBadge = styled.span`
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 12px;
    display: inline-flex;
    align-items: center;
    line-height: 1.4;
    white-space: nowrap;

    &.active {
        color: var(--color-label-success);
        background-color: var(--color-label-success-bg);
    }

    &.inactive {
        color: var(--color-font-secondary);
        background-color: var(--color-label-bg);
        border: 1px solid var(--color-label-border);
    }

    &.suspended {
        color: var(--color-danger);
        background-color: var(--color-danger-bg);
    }
`

const AppIdChip = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 8px;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.04);
    border: 1px solid transparent;
    cursor: pointer;
    width: fit-content;
    max-width: 100%;
    color: var(--color-font-secondary);
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
    font-size: 11.5px;
    transition: all 0.15s ease;
    text-align: left;

    .id-label {
        font-weight: 600;
        opacity: 0.75;
        flex-shrink: 0;
    }

    .id-val {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .copy-icon {
        font-size: 11px;
        flex-shrink: 0;
        transition: transform 0.15s ease;

        &.check {
            color: #16a34a;
        }
    }

    &:hover {
        background-color: var(--color-card-bg);
        border-color: var(--color-label-border);
        color: var(--color-font-regular);
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);

        .copy-icon:not(.check) {
            transform: scale(1.1);
            color: var(--color-primary-500);
        }
    }

    &.copied {
        background-color: rgba(34, 197, 94, 0.1);
        border-color: rgba(34, 197, 94, 0.25);
        color: #16a34a;
    }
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

const TwoColGrid = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;

    @media (max-width: 600px) {
        grid-template-columns: 1fr;
    }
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

const ValueCard = styled.div`
    padding: 9px 12px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-label-border);
    border-radius: 8px;
    font-size: 13.5px;
    color: var(--color-font-regular);
    line-height: 1.5;
    word-break: break-all;

    &.monospace {
        font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
        font-size: 12.5px;
    }

    &.muted {
        color: var(--color-font-secondary);
        font-style: italic;
    }

    &.flex-1 {
        flex: 1;
    }
`

const IconUrlRow = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`

const IconThumbnail = styled.img`
    width: 38px;
    height: 38px;
    border-radius: 8px;
    border: 1px solid var(--color-card-border);
    object-fit: cover;
    flex-shrink: 0;
`

const UrlValueCard = styled.a`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 12px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-label-border);
    border-radius: 8px;
    font-size: 13.5px;
    color: var(--color-primary-500);
    text-decoration: none;
    line-height: 1.5;
    word-break: break-all;
    transition: all 0.2s ease;

    .url-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .link-icon {
        width: 12px;
        height: 12px;
        flex-shrink: 0;
        opacity: 0.7;
    }

    &:hover {
        color: var(--color-primary-600);
        border-color: var(--color-primary-500);
        background-color: var(--color-primary-light, rgba(235, 115, 66, 0.04));

        .link-icon {
            opacity: 1;
        }
    }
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
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
    color: var(--color-font-regular);

    .cb-url {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        word-break: break-all;
    }
`

const CopyBtn = styled.button`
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
        color: var(--color-primary-500);
        background-color: var(--color-primary-selected);
    }
`

const ScopeGroup = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`

const ScopeChip = styled.div`
    display: inline-flex;
    flex-direction: column;
    gap: 2px;
    padding: 6px 12px;
    border-radius: 8px;
    background-color: var(--color-primary-selected);
    border: 1px solid rgba(235, 115, 66, 0.2);

    .scope-name {
        font-size: 12px;
        font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
        font-weight: 600;
        color: var(--color-primary-700);
    }

    .scope-desc {
        font-size: 11px;
        color: var(--color-font-secondary);
    }
`

const OptionCard = styled.div`
    padding: 14px 16px;
    border-radius: 8px;
    border: 1px solid var(--color-label-border);
    background-color: var(--color-card-secondary-bg);
    display: flex;
    flex-direction: column;
    gap: 4px;
`

const OptionTitle = styled.span`
    font-size: 13.5px;
    font-weight: 500;
    color: var(--color-font-regular);
`

const OptionDesc = styled.span`
    font-size: 12px;
    color: var(--color-font-secondary);
    line-height: 1.5;
`
