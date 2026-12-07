import styled from '@emotion/styled'
import { getScopeDisplayInfo, SUBJECT_TYPE_META } from '@maps/oauth.scope.map'
import type { AppItem } from '@schema/api/app/response.schema'
import { useToast } from '@ui/Toast.ui'
import { formatDateTime } from '@utils/formatDateTime'
import { useCallback, useRef, useState } from 'react'
import { FaArrowUpRightFromSquare, FaCheck, FaCopy, FaRegCopy } from 'react-icons/fa6'
import { PiPlugsFill } from 'react-icons/pi'

interface AppDetailWidgetProps {
    app: AppItem
}

const normalizeStatus = (status: string): 'active' | 'inactive' | 'suspended' | 'deleted' => {
    const lower = status.toLowerCase()
    if (lower === 'active' || lower === 'inactive' || lower === 'suspended' || lower === 'deleted') return lower
    return 'inactive'
}

const statusLabelMap: Record<'active' | 'inactive' | 'suspended' | 'deleted', string> = {
    active: '正常',
    inactive: '停用',
    suspended: '已暂停',
    deleted: '已删除'
}

const formatDate = (value: Date | string | null | undefined): string => formatDateTime(value)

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
        <DetailContainer>
            {/* Top Overview Card */}
            <HeaderCard>
                <IconWrapper>{app.app_icon ? <img src={app.app_icon} alt={app.name} /> : <PiPlugsFill />}</IconWrapper>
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
            </HeaderCard>

            {/* Section: 基本信息 */}
            <Section>
                <SectionTitle>基本信息</SectionTitle>
                <FieldRow>
                    <FieldLabel>应用描述</FieldLabel>
                    <DescriptionText className={!app.description ? 'muted' : ''}>
                        {app.description || '暂无应用描述'}
                    </DescriptionText>
                </FieldRow>
                <FieldRow>
                    <FieldLabel>应用类型</FieldLabel>
                    <InlineTag>{app.is_internal ? '内置应用 (Internal)' : '第三方应用 (External)'}</InlineTag>
                </FieldRow>
            </Section>

            {/* Section: URL 配置 */}
            <Section>
                <SectionTitle>URL 配置</SectionTitle>
                <FieldRow>
                    <FieldLabel>应用 URL</FieldLabel>
                    {app.app_url ? (
                        <AppUrlLink href={app.app_url} target="_blank" rel="noopener noreferrer" title="访问应用主页">
                            <span>{app.app_url}</span>
                            <FaArrowUpRightFromSquare className="ext-icon" />
                        </AppUrlLink>
                    ) : (
                        <MutedText>未配置应用 URL</MutedText>
                    )}
                </FieldRow>

                <FieldRow>
                    <FieldLabel>回调白名单 (Callback URLs)</FieldLabel>
                    <CallbackDesc>
                        用于鉴权回调 redirect_uri 白名单校验，Ticket 生成时 redirect_url 必须匹配列表之一。
                    </CallbackDesc>
                    {app.callback_urls && app.callback_urls.length > 0 ? (
                        <CallbackList>
                            {app.callback_urls.map((cbUrl, idx) => (
                                <CallbackItem key={idx}>
                                    <span className="cb-url">{cbUrl}</span>
                                    <CopySmallBtn
                                        type="button"
                                        onClick={() => handleCopyUrl(cbUrl, idx)}
                                        title="复制回调地址"
                                    >
                                        {copiedUrlIdx === idx ? <FaCheck style={{ color: '#16a34a' }} /> : <FaCopy />}
                                    </CopySmallBtn>
                                </CallbackItem>
                            ))}
                        </CallbackList>
                    ) : (
                        <MutedText>未配置回调白名单</MutedText>
                    )}
                </FieldRow>
            </Section>

            {/* Section: 权限与高级选项 */}
            <Section>
                <SectionTitle>权限与高级选项</SectionTitle>
                <FieldRow>
                    <FieldLabel>权限范围 (Scopes)</FieldLabel>
                    {app.scopes && app.scopes.length > 0 ? (
                        <ScopeGroup>
                            {app.scopes.map((scope) => {
                                const info = getScopeDisplayInfo(scope)
                                return (
                                    <ScopeChip key={scope}>
                                        <span className="scope-name">{scope}</span>
                                        {info.title !== scope && <span className="scope-desc">{info.title}</span>}
                                    </ScopeChip>
                                )
                            })}
                        </ScopeGroup>
                    ) : (
                        <MutedText>未配置权限范围</MutedText>
                    )}
                </FieldRow>

                <TwoColRow>
                    <FieldRow>
                        <FieldLabel>授权主体类型</FieldLabel>
                        <InlineTag className="highlight">{SUBJECT_TYPE_META[app.subject_type].label}</InlineTag>
                    </FieldRow>
                    <FieldRow>
                        <FieldLabel>Pairwise 匿名标识</FieldLabel>
                        <InlineTag className={app.pairwise ? 'highlight' : ''}>
                            {app.pairwise ? '已启用（独立匿名标识）' : '未启用（通用用户标识）'}
                        </InlineTag>
                    </FieldRow>
                </TwoColRow>
            </Section>

            {/* Section: 时间信息 */}
            <Section>
                <SectionTitle>时间信息</SectionTitle>
                <TimeFooter>
                    <span>创建于 {formatDate(app.created_at)}</span>
                    <span className="dot">·</span>
                    <span>更新于 {formatDate(app.updated_at)}</span>
                </TimeFooter>
            </Section>
        </DetailContainer>
    )
}

export default AppDetailWidget

// ============================================================
// Styled Components
// ============================================================

const DetailContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: 20px;
`

const HeaderCard = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 14px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
    border-radius: 10px;
`

const IconWrapper = styled.div`
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--color-appicon-bg), var(--color-card-bg));
    border: 1px solid var(--color-appicon-border);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;

    svg {
        width: 20px;
        height: 20px;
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
    gap: 5px;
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
    font-size: 15px;
    font-weight: 600;
    color: var(--color-font-regular);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const StatusBadge = styled.span`
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    padding: 2px 8px;
    border-radius: 6px;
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

    &.suspended,
    &.deleted {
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
    font-family: var(--font-family-monospace);
    font-size: var(--font-size-xsmall);
    line-height: 1.4;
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
        font-size: 12px;
        flex-shrink: 0;

        &.check {
            color: #16a34a;
        }
    }

    &:hover {
        background-color: var(--color-card-bg);
        border-color: var(--color-label-border);
        color: var(--color-font-regular);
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
    gap: 10px;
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

const DescriptionText = styled.p`
    margin: 0;
    font-size: 13.5px;
    color: var(--color-font-regular);
    line-height: 1.6;

    &.muted {
        color: var(--color-font-secondary);
        font-style: italic;
    }
`

const FieldRow = styled.div`
    display: flex;
    flex-direction: column;
    gap: 5px;
`

const TwoColRow = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;

    @media (max-width: 500px) {
        grid-template-columns: 1fr;
    }
`

const FieldLabel = styled.span`
    font-size: 12.5px;
    font-weight: 500;
    color: var(--color-font-secondary);
`

const AppUrlLink = styled.a`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13.5px;
    color: var(--color-primary-500);
    text-decoration: none;
    word-break: break-all;
    width: fit-content;

    .ext-icon {
        font-size: 11px;
        opacity: 0.7;
    }

    &:hover {
        color: var(--color-primary-600);
        text-decoration: underline;

        .ext-icon {
            opacity: 1;
        }
    }
`

const CallbackDesc = styled.p`
    margin: 0;
    font-size: 12px;
    color: var(--color-font-secondary);
    line-height: 1.4;
`

const CallbackList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-top: 2px;
`

const CallbackItem = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-label-border);
    border-radius: 6px;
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

const CopySmallBtn = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: var(--color-font-secondary);
    cursor: pointer;
    padding: 3px 4px;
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
    gap: 6px;
`

const ScopeChip = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 6px;
    background-color: var(--color-primary-selected);
    border: 1px solid rgba(235, 115, 66, 0.2);

    .scope-name {
        font-size: var(--font-size-xsmall);
        font-family: var(--font-family-monospace);
        font-weight: 600;
        line-height: 1.4;
        color: var(--color-primary-700);
    }

    .scope-desc {
        font-size: var(--font-size-xsmall);
        line-height: 1.4;
        color: var(--color-font-secondary);
    }
`

const InlineTag = styled.div`
    padding: 6px 10px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-label-border);
    border-radius: 6px;
    font-size: 12.5px;
    color: var(--color-font-regular);
    width: fit-content;

    &.highlight {
        color: var(--color-primary-700);
        background-color: var(--color-primary-selected);
        border-color: rgba(235, 115, 66, 0.2);
    }
`

const MutedText = styled.span`
    font-size: 13px;
    color: var(--color-font-secondary);
    font-style: italic;
`

const TimeFooter = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
    font-variant-numeric: tabular-nums;

    .dot {
        opacity: 0.5;
    }
`
