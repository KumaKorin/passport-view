import {
    AdminPagination,
    CheckboxLabel,
    EmptyStateBox,
    FilterInputWrap,
    FilterSelect,
    Hairline,
    StatusIndicator,
    SurfaceCard
} from '@admin/components/AdminShared'
import { extractHostname, formatNumber, formatShortScope, isSensitiveScope } from '@admin/utils/format'
import AppEditDrawer, { type AdminAppListItem } from '@admin/widgets/AppEditDrawer.widget'
import UserDetailDrawer from '@admin/widgets/UserDetailDrawer.widget'
import { adminListAppsRequest } from '@apis/admin.api'
import styled from '@emotion/styled'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import type { AdminAppsListResponse } from '@schema/api/admin/response.schema'
import { SkeletonBox } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { PiPlugsFill } from 'react-icons/pi'
import { useNavigate, useSearchParams } from 'react-router'

type AppStatusFilter = '' | 'active' | 'inactive' | 'suspended' | 'deleted'
type AppTypeFilter = '' | 'internal' | 'third_party'

const PAGE_SIZE = 18

const APP_STATUS_SORT_ORDER: Record<AdminAppListItem['status'], number> = {
    active: 0,
    suspended: 1,
    inactive: 2,
    deleted: 3
}

const OpenPlatformPage = () => {
    useDocumentTitle('开放平台')
    const { showError } = useToast()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState<AppStatusFilter>((searchParams.get('status') as AppStatusFilter) || '')
    const [appType, setAppType] = useState<AppTypeFilter>('')
    const [includeDeleted, setIncludeDeleted] = useState(
        searchParams.get('include_deleted') === 'true' || searchParams.get('status') === 'deleted'
    )
    const [offset, setOffset] = useState(0)

    const [data, setData] = useState<AdminAppsListResponse | null>(null)
    const [loading, setLoading] = useState(true)
    const [editingApp, setEditingApp] = useState<AdminAppListItem | null>(null)
    const [inspectUserId, setInspectUserId] = useState<string | null>(null)

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setSearch(searchInput.trim())
            setOffset(0)
        }, 300)
        return () => window.clearTimeout(timer)
    }, [searchInput])

    const loadApps = useCallback(async () => {
        setLoading(true)
        try {
            const res = await adminListAppsRequest({
                offset,
                limit: PAGE_SIZE,
                search: search || undefined,
                status: status || undefined,
                is_internal: appType === '' ? undefined : appType === 'internal',
                include_deleted: includeDeleted || status === 'deleted' || undefined
            })
            if (res.success && res.data) {
                setData(res.data)
            } else {
                showError(res.message || '获取应用列表失败')
            }
        } finally {
            setLoading(false)
        }
    }, [offset, search, status, appType, includeDeleted, showError])

    useEffect(() => {
        loadApps()
    }, [loadApps])

    const sortedApps = useMemo(() => {
        if (!data?.items) return []
        return [...data.items].sort((a, b) => {
            const orderDiff = APP_STATUS_SORT_ORDER[a.status] - APP_STATUS_SORT_ORDER[b.status]
            if (orderDiff !== 0) return orderDiff
            if (a.is_internal !== b.is_internal) return a.is_internal ? -1 : 1
            return 0
        })
    }, [data])

    const internalCount = useMemo(() => {
        if (!data) return 0
        return data.items.filter((i) => i.is_internal).length
    }, [data])

    return (
        <PageWrap>
            <PageHeader>
                <PageTitle>开放平台</PageTitle>
                <HeaderSummary>
                    共 {formatNumber(data?.total)} 个应用 · 当前页 {internalCount} 个官方内部
                </HeaderSummary>
            </PageHeader>

            <FilterCard>
                <FilterControls>
                    <FilterInputWrap $width="280px">
                        <FiSearch />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="搜索应用名称"
                        />
                    </FilterInputWrap>

                    <FilterSelect
                        value={status}
                        onChange={(e) => {
                            const next = e.target.value as AppStatusFilter
                            setStatus(next)
                            if (next === 'deleted') setIncludeDeleted(true)
                            setOffset(0)
                        }}
                    >
                        <option value="">状态：全部</option>
                        <option value="active">状态：正常</option>
                        <option value="inactive">状态：不活跃</option>
                        <option value="suspended">状态：暂挂</option>
                        <option value="deleted">状态：已删除</option>
                    </FilterSelect>

                    <FilterSelect
                        value={appType}
                        onChange={(e) => {
                            setAppType(e.target.value as AppTypeFilter)
                            setOffset(0)
                        }}
                    >
                        <option value="">类型：全部</option>
                        <option value="internal">类型：官方内部</option>
                        <option value="third_party">类型：第三方</option>
                    </FilterSelect>

                    <CheckboxLabel>
                        <input
                            type="checkbox"
                            checked={includeDeleted}
                            onChange={(e) => {
                                setIncludeDeleted(e.target.checked)
                                setOffset(0)
                            }}
                        />
                        <span>包含已删除</span>
                    </CheckboxLabel>
                </FilterControls>

                <CountHint>共 {formatNumber(data?.total)} 项</CountHint>
            </FilterCard>

            {loading ? (
                <CardGrid>
                    {Array.from({ length: 6 }).map((_, idx) => (
                        <SkeletonBox key={idx} $height="232px" $radius="12px" />
                    ))}
                </CardGrid>
            ) : !data || data.items.length === 0 ? (
                <SurfaceCard>
                    <EmptyStateBox>暂无符合条件的应用</EmptyStateBox>
                </SurfaceCard>
            ) : (
                <>
                    <CardGrid>
                        {sortedApps.map((app) => {
                            const hasSensitive = app.scopes.some(isSensitiveScope)
                            const scopeDisplay =
                                app.scopes.length > 0 ? app.scopes.map(formatShortScope).join(', ') : 'none'
                            const ownerLabel = app.created_by
                                ? app.created_by.display_name || app.created_by.username
                                : '系统内置'

                            return (
                                <AppCard
                                    key={app.id}
                                    $deleted={app.status === 'deleted'}
                                    onClick={() => setEditingApp(app)}
                                >
                                    <CardTop>
                                        <AppIdentity>
                                            <AppIconBox>
                                                {app.app_icon ? (
                                                    <img src={app.app_icon} alt={app.name} />
                                                ) : (
                                                    <PiPlugsFill />
                                                )}
                                            </AppIconBox>
                                            <AppNameGroup>
                                                <div className="row">
                                                    <span className="name" title={app.name}>
                                                        {app.name}
                                                    </span>
                                                    {app.is_internal && <span className="official">· 官方</span>}
                                                </div>
                                                <span className="host">{extractHostname(app.app_url)}</span>
                                            </AppNameGroup>
                                        </AppIdentity>
                                        <StatusIndicator status={app.status} size={12} />
                                    </CardTop>

                                    <AppDesc title={app.description || ''}>{app.description || '暂无应用描述'}</AppDesc>

                                    <Specs>
                                        <span className="spec-line">
                                            {app.subject_type} · {app.pairwise ? '匿名 Pairwise' : '明文 ID'} ·{' '}
                                            {app.callback_urls.length} 条回调
                                        </span>
                                        <div className="scopes-line">
                                            <span className="k">Scopes:</span>
                                            <span className={hasSensitive ? 'v sensitive' : 'v'}>{scopeDisplay}</span>
                                        </div>
                                    </Specs>

                                    <Hairline />

                                    <CardFooter>
                                        {app.created_by ? (
                                            <OwnerBtn
                                                type="button"
                                                title={`点击查看归属用户 (${app.created_by.display_name || app.created_by.username})`}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setInspectUserId(app.created_by!.id)
                                                }}
                                            >
                                                {ownerLabel}
                                            </OwnerBtn>
                                        ) : (
                                            <span className="owner">{ownerLabel}</span>
                                        )}
                                        <span className="chevron">›</span>
                                    </CardFooter>
                                </AppCard>
                            )
                        })}
                    </CardGrid>

                    {data.total > PAGE_SIZE && (
                        <SurfaceCard>
                            <AdminPagination
                                total={data.total}
                                offset={offset}
                                limit={PAGE_SIZE}
                                onChangeOffset={setOffset}
                            />
                        </SurfaceCard>
                    )}
                </>
            )}

            <AppEditDrawer
                app={editingApp}
                onClose={() => setEditingApp(null)}
                onUpdated={loadApps}
                onOpenOwner={(uid) => {
                    setEditingApp(null)
                    setInspectUserId(uid)
                }}
            />

            <UserDetailDrawer
                userId={inspectUserId}
                onClose={() => setInspectUserId(null)}
                onUpdated={loadApps}
                onJumpToUserPage={(uid) => {
                    setInspectUserId(null)
                    navigate(`/users?userId=${encodeURIComponent(uid)}`)
                }}
            />
        </PageWrap>
    )
}

export default OpenPlatformPage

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

const HeaderSummary = styled.span`
    font-size: 13px;
    color: #6c6c75;
`

const FilterCard = styled(SurfaceCard)`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 18px;
    gap: 16px;
    flex-wrap: wrap;
`

const FilterControls = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
`

const CountHint = styled.span`
    font-size: 12px;
    color: #8a8a93;
    white-space: nowrap;
`

const CardGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;

    @media (max-width: 1100px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: 720px) {
        grid-template-columns: 1fr;
    }
`

const AppCard = styled(SurfaceCard)<{ $deleted?: boolean }>`
    padding: 22px 22px 18px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    cursor: pointer;
    border: 1px solid transparent;
    opacity: ${(p) => (p.$deleted ? 0.68 : 1)};
    transition:
        transform 0.16s ease,
        box-shadow 0.16s ease,
        border-color 0.16s ease,
        opacity 0.16s ease;

    &:hover {
        opacity: 1;
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.07);
        border-color: #e4e4ea;
    }
`

const CardTop = styled.div`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
`

const AppIdentity = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    flex: 1;
`

const AppIconBox = styled.div`
    width: 38px;
    height: 38px;
    border-radius: 8px;
    background: #f7f7f9;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
    color: #3f3f46;
    font-size: 18px;

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`

const AppNameGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    .row {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
    }

    .name {
        font-size: 15px;
        font-weight: 700;
        color: #242428;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .official {
        font-size: 12px;
        font-weight: 500;
        color: #8a8a93;
        flex-shrink: 0;
    }

    .host {
        font-size: 12px;
        color: #8a8a93;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`

const AppDesc = styled.p`
    margin: 0;
    font-size: 13px;
    color: #6c6c75;
    line-height: 1.5;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const Specs = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;

    .spec-line {
        color: #8a8a93;
    }

    .scopes-line {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;

        .k {
            color: #8a8a93;
            flex-shrink: 0;
        }

        .v {
            font-weight: 500;
            color: #6c6c75;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;

            &.sensitive {
                color: #b0590a;
            }
        }
    }
`

const CardFooter = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;

    .owner {
        font-size: 12px;
        color: #6c6c75;
    }

    .chevron {
        font-size: 18px;
        color: #8a8a93;
        line-height: 1;
    }
`

const OwnerBtn = styled.button`
    border: none;
    background: none;
    padding: 2px 4px;
    margin-left: -4px;
    border-radius: 4px;
    font-size: 12px;
    color: #6c6c75;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
        background: #f4f4f5;
        color: #ea6c24;
    }
`
