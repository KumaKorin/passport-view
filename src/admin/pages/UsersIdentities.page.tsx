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
import {
    formatLoginTime,
    formatNumber,
    formatShortDate,
    type GlobalRole,
    ROLE_LABEL,
    truncateId
} from '@admin/utils/format'
import ProfileDetailDrawer, { type AdminProfileItem } from '@admin/widgets/ProfileDetailDrawer.widget'
import UserDetailDrawer from '@admin/widgets/UserDetailDrawer.widget'
import { adminListProfilesRequest, adminListUsersRequest } from '@apis/admin.api'
import styled from '@emotion/styled'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import type { AdminUserDetailResponse, AdminUsersListResponse } from '@schema/api/admin/response.schema'
import { SkeletonBox } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import { useCallback, useEffect, useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { useSearchParams } from 'react-router'

type ViewTab = 'users' | 'profiles'
type UserStatusFilter = '' | 'active' | 'inactive' | 'suspended' | 'banned'
type RoleFilter = '' | GlobalRole

const PAGE_SIZE = 20

const UsersIdentitiesPage = () => {
    useDocumentTitle('用户与身份')
    const { showError } = useToast()
    const [searchParams, setSearchParams] = useSearchParams()

    const initialTab: ViewTab = searchParams.get('tab') === 'profiles' ? 'profiles' : 'users'
    const initialStatus = (searchParams.get('status') as UserStatusFilter) || ''

    const [activeTab, setActiveTab] = useState<ViewTab>(initialTab)

    // Users state
    const [userSearchInput, setUserSearchInput] = useState('')
    const [userSearch, setUserSearch] = useState('')
    const [userStatus, setUserStatus] = useState<UserStatusFilter>(initialTab === 'users' ? initialStatus : '')
    const [userRole, setUserRole] = useState<RoleFilter>('')
    const [userIncludeDeleted, setUserIncludeDeleted] = useState(false)
    const [userOffset, setUserOffset] = useState(0)
    const [usersData, setUsersData] = useState<AdminUsersListResponse | null>(null)
    const [usersLoading, setUsersLoading] = useState(true)

    // Profiles state
    const [profileSearchInput, setProfileSearchInput] = useState('')
    const [profileSearch, setProfileSearch] = useState('')
    const [profileStatus, setProfileStatus] = useState<UserStatusFilter>(initialTab === 'profiles' ? initialStatus : '')
    const [profileIncludeDeleted, setProfileIncludeDeleted] = useState(false)
    const [profileOffset, setProfileOffset] = useState(0)
    const [profilesData, setProfilesData] = useState<{
        items: AdminProfileItem[]
        total: number
        offset: number
        limit: number
    } | null>(null)
    const [profilesLoading, setProfilesLoading] = useState(true)

    // Drawers
    const [selectedUserId, setSelectedUserId] = useState<string | null>(() => searchParams.get('userId'))
    const [selectedProfile, setSelectedProfile] = useState<AdminProfileItem | null>(null)

    // Sync tab & userId from URL changes
    useEffect(() => {
        const urlTab = searchParams.get('tab') === 'profiles' ? 'profiles' : 'users'
        setActiveTab(urlTab)
        const urlUserId = searchParams.get('userId')
        if (urlUserId) {
            setSelectedUserId(urlUserId)
        }
    }, [searchParams])

    // Debounce searches
    useEffect(() => {
        const timer = window.setTimeout(() => {
            setUserSearch(userSearchInput.trim())
            setUserOffset(0)
        }, 300)
        return () => window.clearTimeout(timer)
    }, [userSearchInput])

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setProfileSearch(profileSearchInput.trim())
            setProfileOffset(0)
        }, 300)
        return () => window.clearTimeout(timer)
    }, [profileSearchInput])

    const loadUsers = useCallback(async () => {
        setUsersLoading(true)
        try {
            const res = await adminListUsersRequest({
                offset: userOffset,
                limit: PAGE_SIZE,
                search: userSearch || undefined,
                status: userStatus || undefined,
                global_role: userRole || undefined,
                include_deleted: userIncludeDeleted || undefined
            })
            if (res.success && res.data) {
                setUsersData(res.data)
            } else {
                showError(res.message || '获取用户列表失败')
            }
        } finally {
            setUsersLoading(false)
        }
    }, [userOffset, userSearch, userStatus, userRole, userIncludeDeleted, showError])

    const loadProfiles = useCallback(async () => {
        setProfilesLoading(true)
        try {
            const res = await adminListProfilesRequest({
                offset: profileOffset,
                limit: PAGE_SIZE,
                search: profileSearch || undefined,
                status: profileStatus || undefined,
                include_deleted: profileIncludeDeleted || undefined
            })
            if (res.success && res.data) {
                setProfilesData(res.data)
            } else {
                showError(res.message || '获取身份列表失败')
            }
        } finally {
            setProfilesLoading(false)
        }
    }, [profileOffset, profileSearch, profileStatus, profileIncludeDeleted, showError])

    useEffect(() => {
        loadUsers()
    }, [loadUsers])

    useEffect(() => {
        loadProfiles()
    }, [loadProfiles])

    const handleSwitchTab = (tab: ViewTab) => {
        setActiveTab(tab)
        const next = new URLSearchParams(searchParams)
        if (tab === 'profiles') {
            next.set('tab', 'profiles')
        } else {
            next.delete('tab')
        }
        next.delete('status')
        setSearchParams(next, { replace: true })
    }

    const handleSelectProfileFromUser = (
        prof: AdminUserDetailResponse['profiles'][number],
        user: AdminUserDetailResponse['user']
    ) => {
        setSelectedUserId(null)
        setSelectedProfile({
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

    return (
        <PageWrap>
            <PageHeader>
                <PageTitle>用户与身份</PageTitle>
                <ViewTabs>
                    <TabButton type="button" $active={activeTab === 'users'} onClick={() => handleSwitchTab('users')}>
                        <div className="label">
                            <span className="name">用户</span>
                            <span className="count">{formatNumber(usersData?.total)}</span>
                        </div>
                        <TabIndicator $active={activeTab === 'users'} />
                    </TabButton>
                    <TabButton
                        type="button"
                        $active={activeTab === 'profiles'}
                        onClick={() => handleSwitchTab('profiles')}
                    >
                        <div className="label">
                            <span className="name">身份</span>
                            <span className="count">{formatNumber(profilesData?.total)}</span>
                        </div>
                        <TabIndicator $active={activeTab === 'profiles'} />
                    </TabButton>
                </ViewTabs>
            </PageHeader>

            {activeTab === 'users' ? (
                <SurfaceCard>
                    <Toolbar>
                        <FilterGroup>
                            <FilterInputWrap $width="280px">
                                <FiSearch />
                                <input
                                    type="text"
                                    value={userSearchInput}
                                    onChange={(e) => setUserSearchInput(e.target.value)}
                                    placeholder="搜索用户名、昵称或邮箱"
                                />
                            </FilterInputWrap>

                            <FilterSelect
                                value={userStatus}
                                onChange={(e) => {
                                    setUserStatus(e.target.value as UserStatusFilter)
                                    setUserOffset(0)
                                }}
                            >
                                <option value="">状态：全部</option>
                                <option value="active">状态：正常</option>
                                <option value="inactive">状态：不活跃</option>
                                <option value="suspended">状态：暂挂</option>
                                <option value="banned">状态：封禁</option>
                            </FilterSelect>

                            <FilterSelect
                                value={userRole}
                                onChange={(e) => {
                                    setUserRole(e.target.value as RoleFilter)
                                    setUserOffset(0)
                                }}
                            >
                                <option value="">角色：全部</option>
                                <option value="owner">角色：Owner</option>
                                <option value="staff">角色：Staff</option>
                                <option value="moderator">角色：Moderator</option>
                                <option value="member">角色：Member</option>
                            </FilterSelect>

                            <CheckboxLabel>
                                <input
                                    type="checkbox"
                                    checked={userIncludeDeleted}
                                    onChange={(e) => {
                                        setUserIncludeDeleted(e.target.checked)
                                        setUserOffset(0)
                                    }}
                                />
                                <span>包含已删除</span>
                            </CheckboxLabel>
                        </FilterGroup>

                        <TotalCount>共 {formatNumber(usersData?.total)} 位用户</TotalCount>
                    </Toolbar>

                    <Hairline />

                    <TableScroll>
                        <TableInner>
                            <UserTableHead>
                                <span>用户</span>
                                <span>邮箱</span>
                                <span>角色</span>
                                <span>状态</span>
                                <span>身份 / 应用</span>
                                <span>最近登录</span>
                                <span />
                            </UserTableHead>
                            <Hairline />

                            {usersLoading ? (
                                <SkeletonRows>
                                    {Array.from({ length: 6 }).map((_, idx) => (
                                        <SkeletonBox key={idx} $height="52px" $radius="6px" />
                                    ))}
                                </SkeletonRows>
                            ) : !usersData || usersData.items.length === 0 ? (
                                <EmptyStateBox>没有符合条件的用户记录</EmptyStateBox>
                            ) : (
                                usersData.items.map((u) => {
                                    const isElevated = u.global_role === 'owner' || u.global_role === 'staff'
                                    const isSelected = selectedUserId === u.id
                                    const counts = (u as typeof u & { _count?: typeof u.count })._count ?? u.count
                                    return (
                                        <div key={u.id}>
                                            <UserTableRow
                                                $selected={isSelected}
                                                onClick={() => setSelectedUserId(u.id)}
                                            >
                                                <UserCell>
                                                    <Avatar32 src={DEFAULT_AVATAR_URL} alt={u.display_name} />
                                                    <CellTextStack>
                                                        <span className="primary">
                                                            {u.display_name}
                                                            {u.deleted_at ? <DeletedTag>已删除</DeletedTag> : null}
                                                        </span>
                                                        <span className="secondary">@{u.username}</span>
                                                    </CellTextStack>
                                                </UserCell>
                                                <MutedCell title={u.email}>{u.email}</MutedCell>
                                                <RoleCell $strong={isElevated}>{ROLE_LABEL[u.global_role]}</RoleCell>
                                                <StatusCell>
                                                    <StatusIndicator status={u.status} />
                                                </StatusCell>
                                                <MutedCell>
                                                    {counts?.profiles ?? 0} 身份 · {counts?.owned_apps ?? 0} 应用
                                                </MutedCell>
                                                <LightCell>{formatLoginTime(u.last_login_at)}</LightCell>
                                                <ChevronCell>›</ChevronCell>
                                            </UserTableRow>
                                            <Hairline />
                                        </div>
                                    )
                                })
                            )}
                        </TableInner>
                    </TableScroll>

                    <AdminPagination
                        total={usersData?.total ?? 0}
                        offset={userOffset}
                        limit={PAGE_SIZE}
                        onChangeOffset={setUserOffset}
                    />
                </SurfaceCard>
            ) : (
                <SurfaceCard>
                    <Toolbar>
                        <FilterGroup>
                            <FilterInputWrap $width="280px">
                                <FiSearch />
                                <input
                                    type="text"
                                    value={profileSearchInput}
                                    onChange={(e) => setProfileSearchInput(e.target.value)}
                                    placeholder="搜索玩家名或 UUID"
                                />
                            </FilterInputWrap>

                            <FilterSelect
                                value={profileStatus}
                                onChange={(e) => {
                                    setProfileStatus(e.target.value as UserStatusFilter)
                                    setProfileOffset(0)
                                }}
                            >
                                <option value="">状态：全部</option>
                                <option value="active">状态：正常</option>
                                <option value="inactive">状态：不活跃</option>
                                <option value="suspended">状态：暂挂</option>
                                <option value="banned">状态：封禁</option>
                            </FilterSelect>

                            <CheckboxLabel>
                                <input
                                    type="checkbox"
                                    checked={profileIncludeDeleted}
                                    onChange={(e) => {
                                        setProfileIncludeDeleted(e.target.checked)
                                        setProfileOffset(0)
                                    }}
                                />
                                <span>包含已删除</span>
                            </CheckboxLabel>
                        </FilterGroup>

                        <TotalCount>共 {formatNumber(profilesData?.total)} 个身份</TotalCount>
                    </Toolbar>

                    <Hairline />

                    <TableScroll>
                        <TableInner>
                            <ProfileTableHead>
                                <span>游戏身份</span>
                                <span>所属用户</span>
                                <span>游戏角色</span>
                                <span>状态</span>
                                <span>创建时间</span>
                                <span />
                            </ProfileTableHead>
                            <Hairline />

                            {profilesLoading ? (
                                <SkeletonRows>
                                    {Array.from({ length: 6 }).map((_, idx) => (
                                        <SkeletonBox key={idx} $height="52px" $radius="6px" />
                                    ))}
                                </SkeletonRows>
                            ) : !profilesData || profilesData.items.length === 0 ? (
                                <EmptyStateBox>没有符合条件的身份记录</EmptyStateBox>
                            ) : (
                                profilesData.items.map((p) => {
                                    const pName = p.player?.player_name || '未绑定玩家'
                                    const pAvatar = p.player?.player_name
                                        ? getProfileAvatar(p.player.player_name)
                                        : DEFAULT_AVATAR_URL
                                    const isSelected = selectedProfile?.id === p.id
                                    return (
                                        <div key={p.id}>
                                            <ProfileTableRow
                                                $selected={isSelected}
                                                onClick={() => setSelectedProfile(p)}
                                            >
                                                <UserCell>
                                                    <Avatar32 src={pAvatar} alt={pName} />
                                                    <CellTextStack>
                                                        <span className="primary">
                                                            {pName}
                                                            {p.is_primary ? <PrimaryTag>主身份</PrimaryTag> : null}
                                                            {p.deleted_at ? <DeletedTag>已删除</DeletedTag> : null}
                                                        </span>
                                                        <span className="secondary mono">
                                                            {truncateId(p.player?.uuid || p.id)}
                                                        </span>
                                                    </CellTextStack>
                                                </UserCell>
                                                <CellTextStack>
                                                    <span className="primary sm">{p.user.display_name}</span>
                                                    <span className="secondary">@{p.user.username}</span>
                                                </CellTextStack>
                                                <RoleCell $strong={false}>
                                                    {p.player ? ROLE_LABEL[p.player.role] : '-'}
                                                </RoleCell>
                                                <StatusCell>
                                                    <StatusIndicator status={p.status} />
                                                </StatusCell>
                                                <LightCell>{formatShortDate(p.created_at)}</LightCell>
                                                <ChevronCell>›</ChevronCell>
                                            </ProfileTableRow>
                                            <Hairline />
                                        </div>
                                    )
                                })
                            )}
                        </TableInner>
                    </TableScroll>

                    <AdminPagination
                        total={profilesData?.total ?? 0}
                        offset={profileOffset}
                        limit={PAGE_SIZE}
                        onChangeOffset={setProfileOffset}
                    />
                </SurfaceCard>
            )}

            <UserDetailDrawer
                userId={selectedUserId}
                onClose={() => {
                    setSelectedUserId(null)
                    if (searchParams.has('userId')) {
                        const next = new URLSearchParams(searchParams)
                        next.delete('userId')
                        setSearchParams(next, { replace: true })
                    }
                }}
                onUpdated={() => {
                    loadUsers()
                    loadProfiles()
                }}
                onSelectProfile={handleSelectProfileFromUser}
            />

            <ProfileDetailDrawer
                profile={selectedProfile}
                onClose={() => setSelectedProfile(null)}
                onUpdated={(updatedStatus, updatedReason) => {
                    setSelectedProfile((prev) =>
                        prev ? { ...prev, status: updatedStatus, status_reason: updatedReason } : null
                    )
                    loadProfiles()
                }}
                onOpenUser={(uid) => {
                    setSelectedProfile(null)
                    setSelectedUserId(uid)
                }}
                onJumpToUserPage={(uid) => {
                    setSelectedProfile(null)
                    handleSwitchTab('users')
                    setSelectedUserId(uid)
                }}
            />
        </PageWrap>
    )
}

export default UsersIdentitiesPage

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

const ViewTabs = styled.div`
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
        transition: color 0.15s ease;
    }

    .count {
        font-size: 12px;
        color: #8a8a93;
    }

    &:hover .name {
        color: #242428;
    }
`

const TabIndicator = styled.div<{ $active: boolean }>`
    height: 2px;
    width: 58px;
    border-radius: 1px;
    background: ${(p) => (p.$active ? '#ea6c24' : 'transparent')};
    transition: background-color 0.2s ease;
`

const Toolbar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 24px;
    gap: 16px;
    flex-wrap: wrap;
`

const FilterGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
`

const TotalCount = styled.span`
    font-size: 12px;
    color: #8a8a93;
    white-space: nowrap;
`

const TableScroll = styled.div`
    width: 100%;
    overflow-x: auto;
`

const TableInner = styled.div`
    min-width: 960px;
`

const USER_COLS = 'minmax(220px, 1.35fr) minmax(180px, 1.05fr) 110px minmax(220px, 1.45fr) 130px 120px 24px'
const PROFILE_COLS = 'minmax(240px, 1.5fr) minmax(180px, 1.1fr) 110px minmax(240px, 1.5fr) 120px 24px'

const UserTableHead = styled.div`
    display: grid;
    grid-template-columns: ${USER_COLS};
    gap: 16px;
    align-items: center;
    padding: 11px 24px;
    font-size: 12px;
    font-weight: 500;
    color: #8a8a93;
`

const ProfileTableHead = styled.div`
    display: grid;
    grid-template-columns: ${PROFILE_COLS};
    gap: 16px;
    align-items: center;
    padding: 11px 24px;
    font-size: 12px;
    font-weight: 500;
    color: #8a8a93;
`

const UserTableRow = styled.div<{ $selected: boolean }>`
    display: grid;
    grid-template-columns: ${USER_COLS};
    gap: 16px;
    align-items: center;
    padding: 15px 24px;
    background: ${(p) => (p.$selected ? '#f7f7f9' : '#ffffff')};
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background: #f7f7f9;
    }
`

const ProfileTableRow = styled.div<{ $selected: boolean }>`
    display: grid;
    grid-template-columns: ${PROFILE_COLS};
    gap: 16px;
    align-items: center;
    padding: 15px 24px;
    background: ${(p) => (p.$selected ? '#f7f7f9' : '#ffffff')};
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background: #f7f7f9;
    }
`

const UserCell = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
`

const Avatar32 = styled.img`
    width: 32px;
    height: 32px;
    border-radius: 6px;
    object-fit: cover;
    flex-shrink: 0;
`

const CellTextStack = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    .primary {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 14px;
        font-weight: 500;
        color: #242428;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        &.sm {
            font-size: 13px;
        }
    }

    .secondary {
        font-size: 12px;
        color: #8a8a93;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        &.mono {
            font-family: var(--font-family-monospace);
            font-size: 11px;
        }
    }
`

const PrimaryTag = styled.span`
    font-size: 10px;
    font-weight: 500;
    padding: 1px 6px;
    border-radius: 4px;
    background: rgba(234, 108, 36, 0.12);
    color: #ea6c24;
    flex-shrink: 0;
`

const DeletedTag = styled.span`
    font-size: 10px;
    font-weight: 500;
    padding: 1px 6px;
    border-radius: 4px;
    background: rgba(239, 68, 68, 0.12);
    color: #d12a2a;
    flex-shrink: 0;
`

const MutedCell = styled.span`
    font-size: 13px;
    color: #6c6c75;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const LightCell = styled.span`
    font-size: 13px;
    color: #8a8a93;
    white-space: nowrap;
`

const RoleCell = styled.span<{ $strong: boolean }>`
    font-size: 13px;
    font-weight: ${(p) => (p.$strong ? 500 : 400)};
    color: ${(p) => (p.$strong ? '#242428' : '#6c6c75')};
`

const StatusCell = styled.div`
    min-width: 0;
    display: flex;
    align-items: center;
`

const ChevronCell = styled.span`
    text-align: right;
    font-size: 18px;
    color: #8a8a93;
`

const SkeletonRows = styled.div`
    padding: 16px 24px;
    display: flex;
    flex-direction: column;
    gap: 10px;
`
