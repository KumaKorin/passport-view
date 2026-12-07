import { AdminDrawer, CompactBtn, DrawerCloseBtn, Hairline, StatusIndicator } from '@admin/components/AdminShared'
import {
    canChangeRole,
    canOperateTarget,
    extractHostname,
    formatLoginTime,
    formatShortDate,
    ROLE_LABEL,
    STATUS_META
} from '@admin/utils/format'
import {
    adminGetUserDetailRequest,
    adminRevokeUserSessionsRequest,
    adminUpdateUserRoleRequest,
    adminUpdateUserStatusRequest
} from '@apis/admin.api'
import { useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { normalizeRole } from '@maps/profile.text.map'
import type { AdminUserDetailResponse } from '@schema/api/admin/response.schema'
import { SkeletonBox } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import { sortProfilesByPrimaryAndCreatedAt } from '@utils/sortProfiles'
import ModalWidget from '@widgets/common/Modal.widget'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { PiPlugsFill } from 'react-icons/pi'

export interface UserDetailDrawerProps {
    userId: string | null
    onClose: () => void
    onUpdated: () => void
    onSelectProfile?: (
        profile: AdminUserDetailResponse['profiles'][number],
        user: AdminUserDetailResponse['user']
    ) => void
    onJumpToUserPage?: (userId: string) => void
}

type UserStatus = 'active' | 'inactive' | 'suspended' | 'banned'
type AssignableRole = 'member' | 'moderator' | 'staff'

const UserDetailDrawer = ({ userId, onClose, onUpdated, onSelectProfile, onJumpToUserPage }: UserDetailDrawerProps) => {
    const { user: operator } = useUserSession()
    const { showInfo, showError } = useToast()

    const [detail, setDetail] = useState<AdminUserDetailResponse | null>(null)
    const [loading, setLoading] = useState(false)

    // Sub-modals
    const [statusModalOpen, setStatusModalOpen] = useState(false)
    const [nextStatus, setNextStatus] = useState<UserStatus>('active')
    const [statusReason, setStatusReason] = useState('')
    const [statusSubmitting, setStatusSubmitting] = useState(false)

    const [roleModalOpen, setRoleModalOpen] = useState(false)
    const [nextRole, setNextRole] = useState<AssignableRole>('member')
    const [roleSubmitting, setRoleSubmitting] = useState(false)

    const [revokeModalOpen, setRevokeModalOpen] = useState(false)
    const [revokeSubmitting, setRevokeSubmitting] = useState(false)

    const fetchDetail = useCallback(
        async (id: string) => {
            setLoading(true)
            try {
                const res = await adminGetUserDetailRequest(id)
                if (res.success && res.data) {
                    setDetail(res.data)
                } else {
                    showError(res.message || '获取用户详情失败')
                }
            } finally {
                setLoading(false)
            }
        },
        [showError]
    )

    useEffect(() => {
        if (userId) {
            fetchDetail(userId)
        } else {
            setDetail(null)
        }
    }, [userId, fetchDetail])

    const operatorRole = operator ? normalizeRole(operator.global_role) : undefined
    const targetUser = detail?.user
    const canOperate = targetUser
        ? canOperateTarget(operator?.id, operatorRole, targetUser.id, targetUser.global_role)
        : false
    const canEditRole = targetUser
        ? canChangeRole(operator?.id, operatorRole, targetUser.id, targetUser.global_role)
        : false

    const sortedProfiles = useMemo(
        () =>
            sortProfilesByPrimaryAndCreatedAt(detail?.profiles ?? [], (p) => ({
                isPrimary: p.is_primary,
                createdAt: p.created_at
            })),
        [detail?.profiles]
    )

    const primaryPlayerName =
        sortedProfiles.find((p) => p.is_primary)?.player?.player_name ?? sortedProfiles[0]?.player?.player_name
    const headerAvatar = primaryPlayerName ? getProfileAvatar(primaryPlayerName) : DEFAULT_AVATAR_URL

    const openStatusModal = () => {
        if (!targetUser) return
        setNextStatus(targetUser.status)
        setStatusReason(targetUser.status_reason ?? '')
        setStatusModalOpen(true)
    }

    const handleSaveStatus = async () => {
        if (!targetUser || statusSubmitting) return
        setStatusSubmitting(true)
        try {
            const res = await adminUpdateUserStatusRequest(targetUser.id, {
                status: nextStatus,
                status_reason: statusReason.trim() ? statusReason.trim() : null
            })
            if (res.success) {
                showInfo(
                    nextStatus === 'active' ? '已更新用户状态为正常' : '已更新用户状态，并自动撤销该用户全部会话与凭证'
                )
                setStatusModalOpen(false)
                await fetchDetail(targetUser.id)
                onUpdated()
            } else {
                showError(res.message || '更新用户状态失败')
            }
        } finally {
            setStatusSubmitting(false)
        }
    }

    const openRoleModal = () => {
        if (!targetUser || targetUser.global_role === 'owner') return
        setNextRole(targetUser.global_role)
        setRoleModalOpen(true)
    }

    const handleSaveRole = async () => {
        if (!targetUser || roleSubmitting) return
        setRoleSubmitting(true)
        try {
            const res = await adminUpdateUserRoleRequest(targetUser.id, {
                global_role: nextRole
            })
            if (res.success) {
                showInfo(`已将角色调整为 ${ROLE_LABEL[nextRole]}，并撤销该用户全部会话`)
                setRoleModalOpen(false)
                await fetchDetail(targetUser.id)
                onUpdated()
            } else {
                showError(res.message || '修改角色失败')
            }
        } finally {
            setRoleSubmitting(false)
        }
    }

    const handleRevokeSessions = async () => {
        if (!targetUser || revokeSubmitting) return
        setRevokeSubmitting(true)
        try {
            const res = await adminRevokeUserSessionsRequest(targetUser.id)
            if (res.success) {
                const sCount = res.data?.sessions?.revoked ?? 0
                const iCount = res.data?.introspects?.revoked ?? 0
                showInfo(`已强制下线：撤销 ${sCount} 个会话、${iCount} 个应用凭证`)
                setRevokeModalOpen(false)
            } else {
                showError(res.message || '强制下线失败')
            }
        } finally {
            setRevokeSubmitting(false)
        }
    }

    return (
        <>
            <AdminDrawer open={Boolean(userId)} onClose={onClose} width={520}>
                {loading || !detail || !targetUser ? (
                    <DrawerBody>
                        <DrawerHeader>
                            <SkeletonBox $width="180px" $height="28px" />
                            <DrawerCloseBtn type="button" onClick={onClose}>
                                ✕
                            </DrawerCloseBtn>
                        </DrawerHeader>
                        <SkeletonBox $height="88px" $radius="8px" />
                        <SkeletonBox $height="120px" $radius="8px" />
                        <SkeletonBox $height="140px" $radius="8px" />
                    </DrawerBody>
                ) : (
                    <DrawerBody>
                        <DrawerHeader>
                            <UserTitleGroup>
                                <Avatar40 src={headerAvatar} alt={targetUser.display_name} />
                                <UserTextMeta>
                                    <h3>{targetUser.display_name}</h3>
                                    <p>
                                        @{targetUser.username} · {targetUser.email}
                                    </p>
                                </UserTextMeta>
                            </UserTitleGroup>
                            <DrawerCloseBtn type="button" onClick={onClose} title="关闭 (Esc)">
                                ✕
                            </DrawerCloseBtn>
                        </DrawerHeader>

                        <MetaSection>
                            <MetaRow>
                                <span className="k">账号状态</span>
                                <StatusVal $color={STATUS_META[targetUser.status].color}>
                                    {STATUS_META[targetUser.status].label}
                                </StatusVal>
                            </MetaRow>
                            {targetUser.status_reason && (
                                <MetaRow>
                                    <span className="k">状态理由</span>
                                    <span className="v muted">{targetUser.status_reason}</span>
                                </MetaRow>
                            )}
                            <MetaRow>
                                <span className="k">全局角色</span>
                                <span className="v strong">{ROLE_LABEL[targetUser.global_role]}</span>
                            </MetaRow>
                            <MetaRow>
                                <span className="k">注册 / 登录</span>
                                <span className="v muted">
                                    {formatShortDate(targetUser.created_at)} &nbsp;/&nbsp;{' '}
                                    {formatLoginTime(targetUser.last_login_at)}
                                </span>
                            </MetaRow>
                            {targetUser.deleted_at && (
                                <MetaRow>
                                    <span className="k">删除时间</span>
                                    <span className="v danger">{formatShortDate(targetUser.deleted_at)}</span>
                                </MetaRow>
                            )}
                        </MetaSection>

                        <ActionsRow>
                            <CompactBtn
                                type="button"
                                $variant="outline"
                                disabled={!canOperate}
                                title={canOperate ? '修改用户状态' : '无法操作自己或同级/更高级角色'}
                                onClick={openStatusModal}
                            >
                                修改状态
                            </CompactBtn>
                            <CompactBtn
                                type="button"
                                $variant="outline"
                                disabled={!canEditRole}
                                title={canEditRole ? '修改全局角色' : '仅 Owner 可调整非 Owner 用户的全局角色'}
                                onClick={openRoleModal}
                            >
                                修改角色
                            </CompactBtn>
                            <CompactBtn
                                type="button"
                                $variant="dangerSoft"
                                disabled={!canOperate}
                                title={canOperate ? '强制撤销全部会话与凭证' : '无法操作自己或同级/更高级角色'}
                                onClick={() => setRevokeModalOpen(true)}
                            >
                                强制下线
                            </CompactBtn>
                        </ActionsRow>

                        <Hairline />

                        <SectionBlock>
                            <SectionTitle>关联身份 ({sortedProfiles.length})</SectionTitle>
                            {sortedProfiles.length === 0 ? (
                                <EmptyHint>暂未绑定游戏身份</EmptyHint>
                            ) : (
                                <IdentityList>
                                    {sortedProfiles.map((prof) => {
                                        const pName = prof.player?.player_name || '未绑定玩家'
                                        const pAvatar = prof.player?.player_name
                                            ? getProfileAvatar(prof.player.player_name)
                                            : DEFAULT_AVATAR_URL
                                        return (
                                            <IdentityItem
                                                key={prof.id}
                                                onClick={() => onSelectProfile?.(prof, targetUser)}
                                            >
                                                <IdentityLeft>
                                                    <Avatar32 src={pAvatar} alt={pName} />
                                                    <IdentityMeta>
                                                        <div className="top">
                                                            <span>
                                                                {pName}
                                                                {prof.is_primary ? '  ·  主身份' : ''}
                                                            </span>
                                                            {prof.status !== 'active' && (
                                                                <StatusIndicator status={prof.status} size={11} />
                                                            )}
                                                        </div>
                                                        <div className="uuid">{prof.player?.uuid || prof.id}</div>
                                                    </IdentityMeta>
                                                </IdentityLeft>
                                                <Chevron>›</Chevron>
                                            </IdentityItem>
                                        )
                                    })}
                                </IdentityList>
                            )}
                        </SectionBlock>

                        {detail.owned_apps.length > 0 && (
                            <>
                                <Hairline />
                                <SectionBlock>
                                    <SectionTitle>已拥有应用 ({detail.owned_apps.length})</SectionTitle>
                                    <AppCardList>
                                        {detail.owned_apps.map((app) => (
                                            <MiniAppCard key={app.id}>
                                                <MiniAppLeft>
                                                    <MiniAppIcon>
                                                        {app.app_icon ? (
                                                            <img src={app.app_icon} alt={app.name} />
                                                        ) : (
                                                            <PiPlugsFill />
                                                        )}
                                                    </MiniAppIcon>
                                                    <MiniAppMeta>
                                                        <span className="name" title={app.name}>
                                                            {app.name}
                                                        </span>
                                                        <span className="sub">{extractHostname(app.app_url)}</span>
                                                    </MiniAppMeta>
                                                </MiniAppLeft>
                                                <StatusIndicator status={app.status} size={12} />
                                            </MiniAppCard>
                                        ))}
                                    </AppCardList>
                                </SectionBlock>
                            </>
                        )}

                        <Hairline />

                        <SectionBlock>
                            <SectionTitle>用户级已授权应用 ({detail.authorized_apps.length})</SectionTitle>
                            {detail.authorized_apps.length === 0 ? (
                                <EmptyHint>暂无用户级授权记录</EmptyHint>
                            ) : (
                                <AppCardList>
                                    {detail.authorized_apps.map((rec) => (
                                        <MiniAppCard key={`${rec.app_id}-${rec.user_id}`}>
                                            <MiniAppLeft>
                                                <MiniAppIcon>
                                                    {rec.app.app_icon ? (
                                                        <img src={rec.app.app_icon} alt={rec.app.name} />
                                                    ) : (
                                                        <PiPlugsFill />
                                                    )}
                                                </MiniAppIcon>
                                                <MiniAppMeta>
                                                    <span className="name" title={rec.app.name}>
                                                        {rec.app.name}
                                                    </span>
                                                    <span className="sub" title={rec.app.description || ''}>
                                                        {extractHostname(rec.app.app_url)}
                                                        {rec.app.description ? ` · ${rec.app.description}` : ''}
                                                    </span>
                                                </MiniAppMeta>
                                            </MiniAppLeft>
                                            <MiniAppDate>
                                                <span className="label">授权于</span>
                                                <span className="date">{formatShortDate(rec.created_at)}</span>
                                            </MiniAppDate>
                                        </MiniAppCard>
                                    ))}
                                </AppCardList>
                            )}
                        </SectionBlock>
                    </DrawerBody>
                )}
                {!loading && targetUser && onJumpToUserPage && (
                    <>
                        <Hairline style={{ marginTop: 14 }} />
                        <DrawerFooter>
                            <FooterId title={targetUser.id}>ID: {targetUser.id.slice(0, 8)}…</FooterId>
                            <CompactBtn
                                type="button"
                                $variant="outline"
                                onClick={() => onJumpToUserPage(targetUser.id)}
                            >
                                转到用户 →
                            </CompactBtn>
                        </DrawerFooter>
                    </>
                )}
            </AdminDrawer>

            {/* 修改状态弹窗 */}
            <ModalWidget
                open={statusModalOpen}
                title="修改用户状态"
                description={
                    targetUser
                        ? `正在调整 ${targetUser.display_name} (@${targetUser.username}) 的账号状态。设为非「正常」状态将自动撤销其全部会话与第三方应用凭证。`
                        : undefined
                }
                confirmText={statusSubmitting ? '保存中...' : '确认修改'}
                confirmDisabled={statusSubmitting}
                danger={nextStatus === 'banned' || nextStatus === 'suspended'}
                onConfirm={handleSaveStatus}
                onCancel={() => {
                    if (!statusSubmitting) setStatusModalOpen(false)
                }}
            >
                <ModalForm>
                    <FieldGroup>
                        <label>目标状态</label>
                        <ModalSelect
                            value={nextStatus}
                            onChange={(e) => setNextStatus(e.target.value as UserStatus)}
                            disabled={statusSubmitting}
                        >
                            <option value="active">正常 (active)</option>
                            <option value="inactive">不活跃 (inactive)</option>
                            <option value="suspended">暂挂 (suspended)</option>
                            <option value="banned">封禁 (banned)</option>
                        </ModalSelect>
                    </FieldGroup>
                    <FieldGroup>
                        <label>状态理由（可选，恢复为正常且留空时自动清空）</label>
                        <ModalTextarea
                            rows={3}
                            maxLength={500}
                            value={statusReason}
                            onChange={(e) => setStatusReason(e.target.value)}
                            placeholder="填写操作原因，将同步写入审计日志"
                            disabled={statusSubmitting}
                        />
                    </FieldGroup>
                </ModalForm>
            </ModalWidget>

            {/* 修改角色弹窗 */}
            <ModalWidget
                open={roleModalOpen}
                title="修改全局角色"
                description={
                    targetUser
                        ? `变更 ${targetUser.display_name} 的全局角色后，系统将自动撤销其全部会话与凭证以使权限立即生效。`
                        : undefined
                }
                confirmText={roleSubmitting ? '保存中...' : '确认调整'}
                confirmDisabled={roleSubmitting}
                onConfirm={handleSaveRole}
                onCancel={() => {
                    if (!roleSubmitting) setRoleModalOpen(false)
                }}
            >
                <ModalForm>
                    <FieldGroup>
                        <label>全局角色</label>
                        <ModalSelect
                            value={nextRole}
                            onChange={(e) => setNextRole(e.target.value as AssignableRole)}
                            disabled={roleSubmitting}
                        >
                            <option value="member">Member</option>
                            <option value="moderator">Moderator</option>
                            <option value="staff">Staff</option>
                        </ModalSelect>
                    </FieldGroup>
                </ModalForm>
            </ModalWidget>

            {/* 强制下线确认弹窗 */}
            <ModalWidget
                open={revokeModalOpen}
                title="强制下线"
                description={
                    targetUser
                        ? `确认立即撤销 ${targetUser.display_name} (@${targetUser.username}) 的全部登录 Session 与第三方应用 Introspect Token？该用户需要重新登录才能继续使用服务。`
                        : undefined
                }
                confirmText={revokeSubmitting ? '执行中...' : '确认下线'}
                confirmDisabled={revokeSubmitting}
                danger
                onConfirm={handleRevokeSessions}
                onCancel={() => {
                    if (!revokeSubmitting) setRevokeModalOpen(false)
                }}
            />
        </>
    )
}

export default UserDetailDrawer

const DrawerBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 20px;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
    padding-right: 4px;
`

const DrawerFooter = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 14px;
    flex-shrink: 0;
`

const FooterId = styled.span`
    font-size: 12px;
    color: #8a8a93;
    font-family: var(--font-family-monospace);
`

const DrawerHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
`

const UserTitleGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
`

const Avatar40 = styled.img`
    width: 40px;
    height: 40px;
    border-radius: 6px;
    object-fit: cover;
    flex-shrink: 0;
`

const Avatar32 = styled.img`
    width: 32px;
    height: 32px;
    border-radius: 6px;
    object-fit: cover;
    flex-shrink: 0;
`

const UserTextMeta = styled.div`
    min-width: 0;

    h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: #242428;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    p {
        margin: 2px 0 0;
        font-size: 12px;
        color: #8a8a93;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`

const MetaSection = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
`

const MetaRow = styled.div`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;

    .k {
        font-size: 12px;
        color: #8a8a93;
        flex-shrink: 0;
    }

    .v {
        font-size: 13px;
        color: #242428;
        text-align: right;
        word-break: break-word;

        &.strong {
            font-weight: 500;
        }
        &.muted {
            color: #6c6c75;
        }
        &.danger {
            color: #d12a2a;
        }
    }
`

const StatusVal = styled.span<{ $color: string }>`
    font-size: 13px;
    font-weight: 500;
    color: ${(p) => p.$color};
    text-align: right;
    word-break: break-word;
`

const ActionsRow = styled.div`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
`

const SectionBlock = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
`

const SectionTitle = styled.h4`
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: #242428;
`

const IdentityList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`

const IdentityItem = styled.div`
    background: #f7f7f9;
    border-radius: 8px;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background: #ededf1;
    }
`

const IdentityLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
`

const IdentityMeta = styled.div`
    min-width: 0;
    flex: 1;

    .top {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 500;
        color: #242428;
    }

    .uuid {
        margin-top: 2px;
        font-size: 11px;
        color: #8a8a93;
        font-family: var(--font-family-monospace);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`

const Chevron = styled.span`
    font-size: 18px;
    color: #8a8a93;
    flex-shrink: 0;
`

const AppCardList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`

const MiniAppCard = styled.div`
    background: #f7f7f9;
    border: 1px solid #ededf2;
    border-radius: 10px;
    padding: 11px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    transition:
        background-color 0.15s ease,
        border-color 0.15s ease;

    &:hover {
        background: #f1f1f5;
        border-color: #e2e2ea;
    }
`

const MiniAppLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
`

const MiniAppIcon = styled.div`
    width: 34px;
    height: 34px;
    border-radius: 8px;
    background: #ffffff;
    border: 1px solid #e7e7ec;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
    color: #52525b;
    font-size: 16px;

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`

const MiniAppMeta = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    .name {
        font-size: 13px;
        font-weight: 600;
        color: #242428;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .sub {
        font-size: 11px;
        color: #8a8a93;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`

const MiniAppDate = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    flex-shrink: 0;

    .label {
        font-size: 10px;
        color: #a1a1aa;
    }

    .date {
        font-size: 12px;
        color: #6c6c75;
        font-variant-numeric: tabular-nums;
    }
`

const EmptyHint = styled.div`
    font-size: 12px;
    color: #8a8a93;
    padding: 4px 0;
`

const ModalForm = styled.div`
    display: flex;
    flex-direction: column;
    gap: 14px;
`

const FieldGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;

    label {
        font-size: 12px;
        font-weight: 500;
        color: #6c6c75;
    }
`

const ModalSelect = styled.select`
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid #dcdce1;
    background: #f7f7f9;
    font-size: 13px;
    color: #242428;
    outline: none;

    &:focus {
        border-color: #ea6c24;
        background: #ffffff;
    }
`

const ModalTextarea = styled.textarea`
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid #dcdce1;
    background: #f7f7f9;
    font-size: 13px;
    color: #242428;
    resize: vertical;
    outline: none;
    box-sizing: border-box;
    width: 100%;

    &:focus {
        border-color: #ea6c24;
        background: #ffffff;
    }
`
