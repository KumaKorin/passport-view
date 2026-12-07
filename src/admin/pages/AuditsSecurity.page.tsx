import {
    AdminPagination,
    EmptyStateBox,
    FilterInputWrap,
    FilterSelect,
    Hairline,
    SurfaceCard
} from '@admin/components/AdminShared'
import {
    formatResolvedProfile,
    formatResolvedUser,
    formatResolvedUserShort,
    useAuditEntityResolver
} from '@admin/hooks/useAuditEntityResolver'
import { formatAuditTime, formatNumber, truncateId } from '@admin/utils/format'
import ProfileDetailDrawer, { type AdminProfileItem } from '@admin/widgets/ProfileDetailDrawer.widget'
import UserDetailDrawer from '@admin/widgets/UserDetailDrawer.widget'
import { adminListAuditsRequest, adminListSecurityAuditsRequest } from '@apis/admin.api'
import styled from '@emotion/styled'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import type {
    AdminAuditsListResponse,
    AdminSecurityAuditsListResponse,
    AdminUserDetailResponse
} from '@schema/api/admin/response.schema'
import { SkeletonBox } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { useCallback, useEffect, useState } from 'react'
import { FiCopy } from 'react-icons/fi'
import { useNavigate, useSearchParams } from 'react-router'

type AuditTab = 'business' | 'security'
type TimeRange = 'all' | '24h' | '7d' | '30d'
type ActorIdMode = 'user' | 'operator'

const PAGE_SIZE = 20
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const computeFromIso = (range: TimeRange): string | undefined => {
    const now = Date.now()
    if (range === '24h') return new Date(now - 24 * 3600 * 1000).toISOString()
    if (range === '7d') return new Date(now - 7 * 24 * 3600 * 1000).toISOString()
    if (range === '30d') return new Date(now - 30 * 24 * 3600 * 1000).toISOString()
    return undefined
}

const AuditsSecurityPage = () => {
    useDocumentTitle('事件与审计')
    const { showInfo, showError, showWarning } = useToast()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()

    const [activeTab, setActiveTab] = useState<AuditTab>(
        searchParams.get('tab') === 'security' ? 'security' : 'business'
    )

    // Filter inputs
    const [actionInput, setActionInput] = useState('')
    const [ipInput, setIpInput] = useState('')
    const [actorIdInput, setActorIdInput] = useState('')
    const [actorIdMode, setActorIdMode] = useState<ActorIdMode>('operator')
    const [requestIdInput, setRequestIdInput] = useState('')
    const [timeRange, setTimeRange] = useState<TimeRange>('all')

    // Applied debounced filter values
    const [actionFilter, setActionFilter] = useState('')
    const [ipFilter, setIpFilter] = useState('')
    const [actorIdFilter, setActorIdFilter] = useState('')
    const [requestIdFilter, setRequestIdFilter] = useState('')

    const [bizOffset, setBizOffset] = useState(0)
    const [secOffset, setSecOffset] = useState(0)

    const [bizData, setBizData] = useState<AdminAuditsListResponse | null>(null)
    const [secData, setSecData] = useState<AdminSecurityAuditsListResponse | null>(null)
    const [bizLoading, setBizLoading] = useState(true)
    const [secLoading, setSecLoading] = useState(true)

    const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})
    const [inspectUserId, setInspectUserId] = useState<string | null>(null)
    const [inspectProfile, setInspectProfile] = useState<AdminProfileItem | null>(null)
    const resolvedEntities = useAuditEntityResolver(bizData?.items ?? [])

    const handleOpenProfileById = (profileId: string, fallbackUserId?: string | null) => {
        const info = resolvedEntities.profiles[profileId]
        if (info?.fullProfile) {
            setInspectProfile(info.fullProfile)
            return
        }
        if (info?.ownerId) {
            setInspectUserId(info.ownerId)
            return
        }
        if (fallbackUserId) {
            setInspectUserId(fallbackUserId)
            return
        }
        showWarning('暂未找到该身份的详细信息')
    }

    const handleSelectProfileFromUser = (
        prof: AdminUserDetailResponse['profiles'][number],
        user: AdminUserDetailResponse['user']
    ) => {
        setInspectUserId(null)
        setInspectProfile({
            ...prof,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                display_name: user.display_name,
                status: user.status,
                global_role: user.global_role
            }
        })
    }

    useEffect(() => {
        const nextTab: AuditTab = searchParams.get('tab') === 'security' ? 'security' : 'business'
        setActiveTab(nextTab)
    }, [searchParams])

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setActionFilter(actionInput.trim())
            setIpFilter(ipInput.trim())
            setRequestIdFilter(requestIdInput.trim())

            const trimmedActor = actorIdInput.trim()
            if (trimmedActor && !UUID_RE.test(trimmedActor)) {
                showWarning('User / Operator ID 需为完整 UUID 格式，已暂不应用该筛选')
                setActorIdFilter('')
            } else {
                setActorIdFilter(trimmedActor)
            }
            setBizOffset(0)
            setSecOffset(0)
        }, 350)
        return () => window.clearTimeout(timer)
    }, [actionInput, ipInput, actorIdInput, requestIdInput, showWarning])

    const loadBizAudits = useCallback(async () => {
        setBizLoading(true)
        try {
            const res = await adminListAuditsRequest({
                offset: bizOffset,
                limit: PAGE_SIZE,
                action: actionFilter || undefined,
                request_id: requestIdFilter || undefined,
                operator_id: actorIdMode === 'operator' && actorIdFilter ? actorIdFilter : undefined,
                user_id: actorIdMode === 'user' && actorIdFilter ? actorIdFilter : undefined,
                from: computeFromIso(timeRange)
            })
            if (res.success && res.data) {
                setBizData(res.data)
            } else {
                showError(res.message || '获取业务审计日志失败')
            }
        } finally {
            setBizLoading(false)
        }
    }, [bizOffset, actionFilter, requestIdFilter, actorIdMode, actorIdFilter, timeRange, showError])

    const loadSecAudits = useCallback(async () => {
        setSecLoading(true)
        try {
            const res = await adminListSecurityAuditsRequest({
                offset: secOffset,
                limit: PAGE_SIZE,
                action: actionFilter || undefined,
                ip_address: ipFilter || undefined,
                request_id: requestIdFilter || undefined,
                from: computeFromIso(timeRange)
            })
            if (res.success && res.data) {
                setSecData(res.data)
            } else {
                showError(res.message || '获取安全审计日志失败')
            }
        } finally {
            setSecLoading(false)
        }
    }, [secOffset, actionFilter, ipFilter, requestIdFilter, timeRange, showError])

    useEffect(() => {
        loadBizAudits()
    }, [loadBizAudits])

    useEffect(() => {
        loadSecAudits()
    }, [loadSecAudits])

    const handleSwitchTab = (tab: AuditTab) => {
        setActiveTab(tab)
        const next = new URLSearchParams(searchParams)
        if (tab === 'security') {
            next.set('tab', 'security')
        } else {
            next.delete('tab')
        }
        setSearchParams(next, { replace: true })
    }

    const handleClearFilters = () => {
        setActionInput('')
        setIpInput('')
        setActorIdInput('')
        setRequestIdInput('')
        setTimeRange('all')
        setActionFilter('')
        setIpFilter('')
        setActorIdFilter('')
        setRequestIdFilter('')
        setBizOffset(0)
        setSecOffset(0)
    }

    const toggleExpand = (key: string) => {
        setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }))
    }

    const handleCopyJson = async (details: unknown) => {
        try {
            await navigator.clipboard.writeText(JSON.stringify(details ?? {}, null, 2))
            showInfo('已复制 JSON 到剪贴板')
        } catch {
            showError('复制失败，请检查剪贴板权限')
        }
    }

    return (
        <PageWrap>
            <PageHeader>
                <PageTitle>事件与审计</PageTitle>
                <TabsRow>
                    <TabButton
                        type="button"
                        $active={activeTab === 'business'}
                        onClick={() => handleSwitchTab('business')}
                    >
                        <div className="label">
                            <span className="name">业务审计</span>
                            <span className="count">{formatNumber(bizData?.total)}</span>
                        </div>
                        <TabBar $active={activeTab === 'business'} />
                    </TabButton>

                    <TabButton
                        type="button"
                        $active={activeTab === 'security'}
                        onClick={() => handleSwitchTab('security')}
                    >
                        <div className="label">
                            <span className="name">安全审计</span>
                            <span className={(secData?.total ?? 0) > 0 ? 'count danger' : 'count'}>
                                {formatNumber(secData?.total)}
                            </span>
                        </div>
                        <TabBar $active={activeTab === 'security'} />
                    </TabButton>
                </TabsRow>
            </PageHeader>

            <SurfaceCard>
                <Toolbar>
                    <FiltersRow>
                        <FilterInputWrap $width="210px">
                            <input
                                type="text"
                                value={actionInput}
                                onChange={(e) => setActionInput(e.target.value)}
                                placeholder="Action（如 admin.）"
                            />
                        </FilterInputWrap>

                        {activeTab === 'security' ? (
                            <FilterInputWrap $width="160px">
                                <input
                                    type="text"
                                    value={ipInput}
                                    onChange={(e) => setIpInput(e.target.value)}
                                    placeholder="IP 地址"
                                />
                            </FilterInputWrap>
                        ) : (
                            <ActorFilterWrap>
                                <FilterSelect
                                    value={actorIdMode}
                                    onChange={(e) => {
                                        setActorIdMode(e.target.value as ActorIdMode)
                                        setBizOffset(0)
                                    }}
                                >
                                    <option value="operator">Operator ID</option>
                                    <option value="user">User ID</option>
                                </FilterSelect>
                                <FilterInputWrap $width="200px">
                                    <input
                                        type="text"
                                        value={actorIdInput}
                                        onChange={(e) => setActorIdInput(e.target.value)}
                                        placeholder="输入完整 UUID"
                                    />
                                </FilterInputWrap>
                            </ActorFilterWrap>
                        )}

                        <FilterInputWrap $width="195px">
                            <input
                                type="text"
                                value={requestIdInput}
                                onChange={(e) => setRequestIdInput(e.target.value)}
                                placeholder="Request ID"
                            />
                        </FilterInputWrap>

                        <FilterSelect
                            value={timeRange}
                            onChange={(e) => {
                                setTimeRange(e.target.value as TimeRange)
                                setBizOffset(0)
                                setSecOffset(0)
                            }}
                        >
                            <option value="all">全部时间</option>
                            <option value="24h">近 24 小时</option>
                            <option value="7d">近 7 天</option>
                            <option value="30d">近 30 天</option>
                        </FilterSelect>
                    </FiltersRow>

                    <ClearBtn type="button" onClick={handleClearFilters}>
                        清空
                    </ClearBtn>
                </Toolbar>

                <Hairline />

                <TableScroll>
                    <TableInner>
                        {activeTab === 'business' ? (
                            <>
                                <BizHead>
                                    <span>时间</span>
                                    <span>Action</span>
                                    <span>来源 IP</span>
                                    <span>操作者 / 目标</span>
                                    <span>Request ID</span>
                                    <span />
                                </BizHead>
                                <Hairline />

                                {bizLoading ? (
                                    <SkeletonRows>
                                        {Array.from({ length: 6 }).map((_, idx) => (
                                            <SkeletonBox key={idx} $height="44px" $radius="6px" />
                                        ))}
                                    </SkeletonRows>
                                ) : !bizData || bizData.items.length === 0 ? (
                                    <EmptyStateBox>暂无业务审计日志</EmptyStateBox>
                                ) : (
                                    bizData.items.map((item) => {
                                        const expandKey = `biz-${item.id}`
                                        const isExpanded = Boolean(expandedIds[expandKey])
                                        const isAdminAction = item.action.startsWith('admin.')
                                        const opInfo = item.operator_id
                                            ? resolvedEntities.users[item.operator_id]
                                            : undefined
                                        const userInfo = item.user_id ? resolvedEntities.users[item.user_id] : undefined
                                        const profileInfo = item.profile_id
                                            ? resolvedEntities.profiles[item.profile_id]
                                            : undefined

                                        const actorTooltip = [
                                            item.operator_id
                                                ? `操作者: ${formatResolvedUser(opInfo, item.operator_id)} (${item.operator_id})`
                                                : null,
                                            item.user_id
                                                ? `目标用户: ${formatResolvedUser(userInfo, item.user_id)} (${item.user_id})`
                                                : null,
                                            item.profile_id
                                                ? `关联身份: ${formatResolvedProfile(profileInfo, item.profile_id)} (${item.profile_id})`
                                                : null
                                        ]
                                            .filter(Boolean)
                                            .join('\n')

                                        return (
                                            <div key={item.id}>
                                                <BizRow $expanded={isExpanded} onClick={() => toggleExpand(expandKey)}>
                                                    <TimeCell>{formatAuditTime(item.timestamp)}</TimeCell>
                                                    <ActionCell $admin={isAdminAction} title={item.action}>
                                                        {item.action}
                                                    </ActionCell>
                                                    <IpCell>{item.ip_address || '-'}</IpCell>
                                                    <ActorCell title={actorTooltip || '-'}>
                                                        {!item.operator_id && !item.user_id && !item.profile_id ? (
                                                            <span>-</span>
                                                        ) : (
                                                            <ActorLinks>
                                                                {item.operator_id && (
                                                                    <ActorLinkBtn
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            setInspectUserId(item.operator_id!)
                                                                        }}
                                                                    >
                                                                        操作:{' '}
                                                                        {formatResolvedUserShort(
                                                                            opInfo,
                                                                            item.operator_id
                                                                        )}
                                                                    </ActorLinkBtn>
                                                                )}
                                                                {item.user_id && (
                                                                    <ActorLinkBtn
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            setInspectUserId(item.user_id!)
                                                                        }}
                                                                    >
                                                                        用户:{' '}
                                                                        {formatResolvedUserShort(
                                                                            userInfo,
                                                                            item.user_id
                                                                        )}
                                                                    </ActorLinkBtn>
                                                                )}
                                                                {item.profile_id && (
                                                                    <ActorLinkBtn
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            handleOpenProfileById(
                                                                                item.profile_id!,
                                                                                item.user_id
                                                                            )
                                                                        }}
                                                                    >
                                                                        身份:{' '}
                                                                        {formatResolvedProfile(
                                                                            profileInfo,
                                                                            item.profile_id
                                                                        )}
                                                                    </ActorLinkBtn>
                                                                )}
                                                            </ActorLinks>
                                                        )}
                                                    </ActorCell>
                                                    <ReqCell title={item.request_id || '-'}>
                                                        {truncateId(item.request_id, 18, 4)}
                                                    </ReqCell>
                                                    <ExpCell>{isExpanded ? '▴' : '▾'}</ExpCell>
                                                </BizRow>
                                                {isExpanded && (
                                                    <ExpandedPanel>
                                                        <ExpandedMeta>
                                                            <span className="meta-line">
                                                                #{item.id} &nbsp;·&nbsp; Request ID:{' '}
                                                                {item.request_id || '-'} &nbsp;·&nbsp;{' '}
                                                                {item.user_agent || 'Unknown UA'}
                                                            </span>
                                                            <CopyJsonBtn
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    handleCopyJson(item.details)
                                                                }}
                                                            >
                                                                复制 JSON
                                                            </CopyJsonBtn>
                                                        </ExpandedMeta>
                                                        {(item.operator_id || item.user_id || item.profile_id) && (
                                                            <EntityChipRow>
                                                                {item.operator_id && (
                                                                    <EntityChipGroup>
                                                                        <EntityChip
                                                                            type="button"
                                                                            title={`点击查看操作者详情 (${item.operator_id})`}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation()
                                                                                setInspectUserId(item.operator_id!)
                                                                            }}
                                                                        >
                                                                            <span className="k">操作者</span>
                                                                            <span className="v">
                                                                                {formatResolvedUser(
                                                                                    opInfo,
                                                                                    item.operator_id
                                                                                )}
                                                                            </span>
                                                                            <span className="id">
                                                                                {truncateId(item.operator_id, 6, 4)}
                                                                            </span>
                                                                        </EntityChip>
                                                                        <CopyIdIconBtn
                                                                            type="button"
                                                                            title="复制 Operator ID"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation()
                                                                                void navigator.clipboard
                                                                                    .writeText(item.operator_id!)
                                                                                    .then(() =>
                                                                                        showInfo('已复制 Operator ID')
                                                                                    )
                                                                            }}
                                                                        >
                                                                            <FiCopy />
                                                                        </CopyIdIconBtn>
                                                                    </EntityChipGroup>
                                                                )}
                                                                {item.user_id && (
                                                                    <EntityChipGroup>
                                                                        <EntityChip
                                                                            type="button"
                                                                            title={`点击查看目标用户详情 (${item.user_id})`}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation()
                                                                                setInspectUserId(item.user_id!)
                                                                            }}
                                                                        >
                                                                            <span className="k">目标用户</span>
                                                                            <span className="v">
                                                                                {formatResolvedUser(
                                                                                    userInfo,
                                                                                    item.user_id
                                                                                )}
                                                                            </span>
                                                                            <span className="id">
                                                                                {truncateId(item.user_id, 6, 4)}
                                                                            </span>
                                                                        </EntityChip>
                                                                        <CopyIdIconBtn
                                                                            type="button"
                                                                            title="复制 User ID"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation()
                                                                                void navigator.clipboard
                                                                                    .writeText(item.user_id!)
                                                                                    .then(() =>
                                                                                        showInfo('已复制 User ID')
                                                                                    )
                                                                            }}
                                                                        >
                                                                            <FiCopy />
                                                                        </CopyIdIconBtn>
                                                                    </EntityChipGroup>
                                                                )}
                                                                {item.profile_id && (
                                                                    <EntityChipGroup>
                                                                        <EntityChip
                                                                            type="button"
                                                                            title={`点击查看关联身份详情 (${item.profile_id})`}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation()
                                                                                handleOpenProfileById(
                                                                                    item.profile_id!,
                                                                                    item.user_id
                                                                                )
                                                                            }}
                                                                        >
                                                                            <span className="k">关联身份</span>
                                                                            <span className="v">
                                                                                {formatResolvedProfile(
                                                                                    profileInfo,
                                                                                    item.profile_id
                                                                                )}
                                                                            </span>
                                                                            <span className="id">
                                                                                {truncateId(item.profile_id, 6, 4)}
                                                                            </span>
                                                                        </EntityChip>
                                                                        <CopyIdIconBtn
                                                                            type="button"
                                                                            title="复制 Profile ID"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation()
                                                                                void navigator.clipboard
                                                                                    .writeText(item.profile_id!)
                                                                                    .then(() =>
                                                                                        showInfo('已复制 Profile ID')
                                                                                    )
                                                                            }}
                                                                        >
                                                                            <FiCopy />
                                                                        </CopyIdIconBtn>
                                                                    </EntityChipGroup>
                                                                )}
                                                            </EntityChipRow>
                                                        )}
                                                        <JsonPre>{JSON.stringify(item.details ?? {}, null, 2)}</JsonPre>
                                                    </ExpandedPanel>
                                                )}
                                                <Hairline />
                                            </div>
                                        )
                                    })
                                )}
                            </>
                        ) : (
                            <>
                                <SecHead>
                                    <span>时间</span>
                                    <span>Action</span>
                                    <span>来源 IP</span>
                                    <span>Request ID</span>
                                    <span />
                                </SecHead>
                                <Hairline />

                                {secLoading ? (
                                    <SkeletonRows>
                                        {Array.from({ length: 6 }).map((_, idx) => (
                                            <SkeletonBox key={idx} $height="44px" $radius="6px" />
                                        ))}
                                    </SkeletonRows>
                                ) : !secData || secData.items.length === 0 ? (
                                    <EmptyStateBox>暂无安全审计日志</EmptyStateBox>
                                ) : (
                                    secData.items.map((item) => {
                                        const expandKey = `sec-${item.id}`
                                        const isExpanded = Boolean(expandedIds[expandKey])

                                        return (
                                            <div key={item.id}>
                                                <SecRow $expanded={isExpanded} onClick={() => toggleExpand(expandKey)}>
                                                    <TimeCell>{formatAuditTime(item.timestamp)}</TimeCell>
                                                    <ActionCell $admin title={item.action}>
                                                        {item.action}
                                                    </ActionCell>
                                                    <IpCell>{item.ip_address || '-'}</IpCell>
                                                    <ReqCell title={item.request_id || '-'}>
                                                        {truncateId(item.request_id, 22, 4)}
                                                    </ReqCell>
                                                    <ExpCell>{isExpanded ? '▴' : '▾'}</ExpCell>
                                                </SecRow>
                                                {isExpanded && (
                                                    <ExpandedPanel>
                                                        <ExpandedMeta>
                                                            <span className="meta-line">
                                                                #{item.id} &nbsp;·&nbsp; Request ID:{' '}
                                                                {item.request_id || '-'} &nbsp;·&nbsp;{' '}
                                                                {item.user_agent || 'Unknown UA'}
                                                            </span>
                                                            <CopyJsonBtn
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    handleCopyJson(item.details)
                                                                }}
                                                            >
                                                                复制 JSON
                                                            </CopyJsonBtn>
                                                        </ExpandedMeta>
                                                        <JsonPre>{JSON.stringify(item.details ?? {}, null, 2)}</JsonPre>
                                                    </ExpandedPanel>
                                                )}
                                                <Hairline />
                                            </div>
                                        )
                                    })
                                )}
                            </>
                        )}
                    </TableInner>
                </TableScroll>

                <AdminPagination
                    total={activeTab === 'business' ? (bizData?.total ?? 0) : (secData?.total ?? 0)}
                    offset={activeTab === 'business' ? bizOffset : secOffset}
                    limit={PAGE_SIZE}
                    onChangeOffset={activeTab === 'business' ? setBizOffset : setSecOffset}
                />
            </SurfaceCard>

            <UserDetailDrawer
                userId={inspectUserId}
                onClose={() => setInspectUserId(null)}
                onUpdated={loadBizAudits}
                onSelectProfile={handleSelectProfileFromUser}
                onJumpToUserPage={(uid) => {
                    setInspectUserId(null)
                    navigate(`/users?userId=${encodeURIComponent(uid)}`)
                }}
            />

            <ProfileDetailDrawer
                profile={inspectProfile}
                onClose={() => setInspectProfile(null)}
                onUpdated={(updatedStatus, updatedReason) => {
                    setInspectProfile((prev) =>
                        prev ? { ...prev, status: updatedStatus, status_reason: updatedReason } : null
                    )
                    loadBizAudits()
                }}
                onOpenUser={(uid) => {
                    setInspectProfile(null)
                    setInspectUserId(uid)
                }}
                onJumpToUserPage={(uid) => {
                    setInspectProfile(null)
                    navigate(`/users?userId=${encodeURIComponent(uid)}`)
                }}
            />
        </PageWrap>
    )
}

export default AuditsSecurityPage

const PageWrap = styled.div`
    width: 100%;
    max-width: 1416px;
    margin: 0 auto;
    padding: 40px 28px 48px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 20px;

    @media (max-width: 768px) {
        padding: 24px 16px 36px;
    }
`

const PageHeader = styled.div`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
`

const PageTitle = styled.h1`
    margin: 0;
    font-size: 28px;
    font-weight: 700;
    color: #242428;
`

const TabsRow = styled.div`
    display: flex;
    align-items: flex-end;
    gap: 28px;
`

const TabButton = styled.button<{ $active: boolean }>`
    border: none;
    background: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    cursor: pointer;

    .label {
        display: flex;
        align-items: baseline;
        gap: 6px;
    }

    .name {
        font-size: 15px;
        font-weight: ${(p) => (p.$active ? 700 : 500)};
        color: ${(p) => (p.$active ? '#242428' : '#6c6c75')};
    }

    .count {
        font-size: 12px;
        color: #8a8a93;

        &.danger {
            color: #d12a2a;
            font-weight: 500;
        }
    }
`

const TabBar = styled.div<{ $active: boolean }>`
    height: 2px;
    width: 74px;
    border-radius: 1px;
    background: ${(p) => (p.$active ? '#ea6c24' : 'transparent')};
    transition: background-color 0.2s ease;
`

const Toolbar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 24px;
    gap: 14px;
    flex-wrap: wrap;
`

const FiltersRow = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
`

const ActorFilterWrap = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 6px;
`

const ClearBtn = styled.button`
    border: none;
    background: transparent;
    color: #8a8a93;
    font-size: 13px;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 6px;
    transition: color 0.15s ease;

    &:hover {
        color: #242428;
        background: #f4f4f5;
    }
`

const TableScroll = styled.div`
    width: 100%;
    overflow-x: auto;
`

const TableInner = styled.div`
    min-width: 960px;
`

const BIZ_COLS = '150px minmax(240px, 1.55fr) 140px minmax(220px, 1.4fr) minmax(200px, 1.2fr) 28px'
const SEC_COLS = '150px minmax(280px, 1.8fr) 160px minmax(240px, 1.4fr) 28px'

const BizHead = styled.div`
    display: grid;
    grid-template-columns: ${BIZ_COLS};
    gap: 16px;
    padding: 11px 24px;
    font-size: 12px;
    font-weight: 500;
    color: #8a8a93;
`

const SecHead = styled.div`
    display: grid;
    grid-template-columns: ${SEC_COLS};
    gap: 16px;
    padding: 11px 24px;
    font-size: 12px;
    font-weight: 500;
    color: #8a8a93;
`

const BizRow = styled.div<{ $expanded: boolean }>`
    display: grid;
    grid-template-columns: ${BIZ_COLS};
    gap: 16px;
    align-items: center;
    padding: 14px 24px;
    background: ${(p) => (p.$expanded ? '#f7f7f9' : '#ffffff')};
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background: #f7f7f9;
    }
`

const SecRow = styled.div<{ $expanded: boolean }>`
    display: grid;
    grid-template-columns: ${SEC_COLS};
    gap: 16px;
    align-items: center;
    padding: 14px 24px;
    background: ${(p) => (p.$expanded ? '#f7f7f9' : '#ffffff')};
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background: #f7f7f9;
    }
`

const TimeCell = styled.span`
    font-size: 13px;
    color: #8a8a93;
    white-space: nowrap;
`

const ActionCell = styled.span<{ $admin: boolean }>`
    font-size: 13px;
    font-weight: ${(p) => (p.$admin ? 500 : 400)};
    color: ${(p) => (p.$admin ? '#242428' : '#6c6c75')};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const IpCell = styled.span`
    font-size: 13px;
    color: #3f3f46;
    font-family: var(--font-family-monospace);
`

const ActorCell = styled.div`
    font-size: 12px;
    color: #6c6c75;
    min-width: 0;
    overflow: hidden;
`

const ActorLinks = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    overflow: hidden;
    flex-wrap: nowrap;
`

const ActorLinkBtn = styled.button`
    border: none;
    background: #f1f1f5;
    color: #3f3f46;
    font-size: 11px;
    font-weight: 500;
    padding: 2px 7px;
    border-radius: 5px;
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 150px;
    transition:
        background-color 0.15s ease,
        color 0.15s ease;

    &:hover {
        background: rgba(234, 108, 36, 0.14);
        color: #c2410c;
    }
`

const ReqCell = styled.span`
    font-size: 12px;
    color: #8a8a93;
    font-family: var(--font-family-monospace);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const ExpCell = styled.span`
    text-align: right;
    font-size: 13px;
    color: #8a8a93;
`

const ExpandedPanel = styled.div`
    background: #f7f7f9;
    padding: 6px 24px 18px;
    display: flex;
    flex-direction: column;
    gap: 10px;
`

const ExpandedMeta = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;

    .meta-line {
        font-size: 12px;
        color: #6c6c75;
        word-break: break-all;
    }
`

const CopyJsonBtn = styled.button`
    border: none;
    background: transparent;
    font-size: 12px;
    font-weight: 500;
    color: #3f3f46;
    cursor: pointer;
    padding: 3px 8px;
    border-radius: 6px;
    flex-shrink: 0;

    &:hover {
        background: #eaecef;
        color: #ea6c24;
    }
`

const JsonPre = styled.pre`
    margin: 0;
    background: #ffffff;
    border-radius: 8px;
    padding: 12px 16px;
    font-size: 12px;
    line-height: 1.6;
    color: #3f3f46;
    font-family: var(--font-family-monospace);
    white-space: pre-wrap;
    word-break: break-word;
    overflow-x: auto;
`

const EntityChipRow = styled.div`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
`

const EntityChipGroup = styled.div`
    display: inline-flex;
    align-items: center;
    border: 1px solid #e4e4ea;
    background: #ffffff;
    border-radius: 6px;
    overflow: hidden;
    transition: border-color 0.15s ease;

    &:hover {
        border-color: #ea6c24;
    }
`

const EntityChip = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: none;
    background: transparent;
    padding: 4px 8px 4px 10px;
    font-size: 12px;
    cursor: pointer;

    .k {
        color: #8a8a93;
    }

    .v {
        color: #242428;
        font-weight: 500;
    }

    .id {
        color: #a1a1aa;
        font-size: 11px;
        font-family: var(--font-family-monospace);
    }

    &:hover .v {
        color: #ea6c24;
    }
`

const CopyIdIconBtn = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-left: 1px solid #ededf0;
    background: transparent;
    color: #8a8a93;
    padding: 5px 7px;
    cursor: pointer;
    font-size: 12px;

    &:hover {
        background: #f4f4f5;
        color: #242428;
    }
`

const SkeletonRows = styled.div`
    padding: 16px 24px;
    display: flex;
    flex-direction: column;
    gap: 10px;
`
