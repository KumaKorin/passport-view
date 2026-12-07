import { AdminDrawer, CompactBtn, DrawerCloseBtn, Hairline } from '@admin/components/AdminShared'
import {
    canOperateTarget,
    extractHostname,
    formatFullDateTime,
    formatShortDate,
    ROLE_LABEL,
    STATUS_META,
    truncateId
} from '@admin/utils/format'
import { adminGetProfileDetailRequest, adminUpdateProfileStatusRequest } from '@apis/admin.api'
import { useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { normalizeRole } from '@maps/profile.text.map'
import type { AdminProfileDetailResponse, AdminProfilesListResponse } from '@schema/api/admin/response.schema'
import { SkeletonBox } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import ModalWidget from '@widgets/common/Modal.widget'
import { useEffect, useState } from 'react'
import { PiPlugsFill } from 'react-icons/pi'

export type AdminProfileItem = AdminProfilesListResponse['items'][number]
type ProfileStatus = 'active' | 'inactive' | 'suspended' | 'banned'

export interface ProfileDetailDrawerProps {
    profile: AdminProfileItem | null
    onClose: () => void
    onUpdated: (updatedStatus: ProfileStatus, updatedReason: string | null) => void
    onOpenUser: (userId: string) => void
    onJumpToUserPage?: (userId: string) => void
}

const ProfileDetailDrawer = ({
    profile,
    onClose,
    onUpdated,
    onOpenUser,
    onJumpToUserPage
}: ProfileDetailDrawerProps) => {
    const { user: operator } = useUserSession()
    const { showInfo, showError } = useToast()

    const [statusModalOpen, setStatusModalOpen] = useState(false)
    const [nextStatus, setNextStatus] = useState<ProfileStatus>('active')
    const [statusReason, setStatusReason] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const [authorizedApps, setAuthorizedApps] = useState<AdminProfileDetailResponse['authorized_apps']>([])
    const [loadingAuthApps, setLoadingAuthApps] = useState(false)

    useEffect(() => {
        if (!profile) {
            setAuthorizedApps([])
            return
        }
        let cancelled = false
        setLoadingAuthApps(true)
        const loadDetail = async () => {
            try {
                const res = await adminGetProfileDetailRequest(profile.id)
                if (!cancelled && res.success && res.data) {
                    setAuthorizedApps(res.data.authorized_apps ?? [])
                }
            } finally {
                if (!cancelled) setLoadingAuthApps(false)
            }
        }
        void loadDetail()
        return () => {
            cancelled = true
        }
    }, [profile?.id])

    const operatorRole = operator ? normalizeRole(operator.global_role) : undefined
    const canOperate = profile
        ? canOperateTarget(operator?.id, operatorRole, profile.user.id, profile.user.global_role)
        : false

    const playerName = profile?.player?.player_name || '未绑定玩家'
    const avatarUrl = profile?.player?.player_name ? getProfileAvatar(profile.player.player_name) : DEFAULT_AVATAR_URL

    const openStatusModal = () => {
        if (!profile) return
        setNextStatus(profile.status)
        setStatusReason(profile.status_reason ?? '')
        setStatusModalOpen(true)
    }

    const handleSaveStatus = async () => {
        if (!profile || submitting) return
        setSubmitting(true)
        try {
            const trimmedReason = statusReason.trim() || null
            const res = await adminUpdateProfileStatusRequest(profile.id, {
                status: nextStatus,
                status_reason: trimmedReason
            })
            if (res.success) {
                showInfo('身份状态已更新')
                setStatusModalOpen(false)
                onUpdated(nextStatus, nextStatus === 'active' && !trimmedReason ? null : trimmedReason)
            } else {
                showError(res.message || '修改身份状态失败')
            }
        } finally {
            setSubmitting(false)
        }
    }

    const handleCopy = async (text: string, label: string) => {
        try {
            await navigator.clipboard.writeText(text)
            showInfo(`已复制 ${label}`)
        } catch {
            showError('复制失败，请手动复制')
        }
    }

    return (
        <>
            <AdminDrawer open={Boolean(profile)} onClose={onClose} width={520}>
                {profile && (
                    <DrawerLayout>
                        <DrawerBody>
                            <DrawerHeader>
                                <TitleGroup>
                                    <Avatar40 src={avatarUrl} alt={playerName} />
                                    <TextMeta>
                                        <h3>{playerName}</h3>
                                        <p>
                                            {profile.is_primary ? '主身份' : '普通身份'} ·{' '}
                                            {truncateId(profile.player?.uuid || profile.id)}
                                        </p>
                                    </TextMeta>
                                </TitleGroup>
                                <DrawerCloseBtn type="button" onClick={onClose} title="关闭 (Esc)">
                                    ✕
                                </DrawerCloseBtn>
                            </DrawerHeader>

                            <MetaSection>
                                <MetaRow>
                                    <span className="k">所属用户</span>
                                    <OwnerLink
                                        type="button"
                                        title={`@${profile.user.username} (${profile.user.id})`}
                                        onClick={() => onOpenUser(profile.user.id)}
                                    >
                                        {profile.user.display_name || profile.user.username} ›
                                    </OwnerLink>
                                </MetaRow>
                                <MetaRow>
                                    <span className="k">身份状态</span>
                                    <StatusVal $color={STATUS_META[profile.status].color}>
                                        {STATUS_META[profile.status].label}
                                    </StatusVal>
                                </MetaRow>
                                {profile.status_reason && (
                                    <MetaRow>
                                        <span className="k">状态理由</span>
                                        <span className="v muted">{profile.status_reason}</span>
                                    </MetaRow>
                                )}
                                <MetaRow>
                                    <span className="k">游戏角色</span>
                                    <span className="v muted">
                                        {profile.player ? ROLE_LABEL[profile.player.role] : '未绑定'}
                                    </span>
                                </MetaRow>
                            </MetaSection>

                            <div>
                                <CompactBtn
                                    type="button"
                                    $variant="outline"
                                    disabled={!canOperate}
                                    title={canOperate ? '修改此游戏身份状态' : '无法操作自己或同级/更高级角色名下身份'}
                                    onClick={openStatusModal}
                                >
                                    修改身份状态
                                </CompactBtn>
                            </div>

                            <Hairline />

                            <DetailBlock>
                                <SectionTitle>已授权应用 ({authorizedApps.length})</SectionTitle>
                                {loadingAuthApps ? (
                                    <SkeletonBox $height="64px" $radius="8px" />
                                ) : authorizedApps.length === 0 ? (
                                    <EmptyHint>暂无身份级已授权应用</EmptyHint>
                                ) : (
                                    <AuthAppsList>
                                        {authorizedApps.map((rec) => (
                                            <AuthAppCard key={`${rec.profile_id}-${rec.app_id}`}>
                                                <AuthAppLeft>
                                                    <AuthAppIcon>
                                                        {rec.app.app_icon ? (
                                                            <img src={rec.app.app_icon} alt={rec.app.name} />
                                                        ) : (
                                                            <PiPlugsFill />
                                                        )}
                                                    </AuthAppIcon>
                                                    <AuthAppMeta>
                                                        <span className="name" title={rec.app.name}>
                                                            {rec.app.name}
                                                        </span>
                                                        <span className="host" title={rec.app.description || ''}>
                                                            {extractHostname(rec.app.app_url)}
                                                            {rec.app.description ? ` · ${rec.app.description}` : ''}
                                                        </span>
                                                    </AuthAppMeta>
                                                </AuthAppLeft>
                                                <AuthAppRight>
                                                    <span className="date-label">授权于</span>
                                                    <span className="date">{formatShortDate(rec.created_at)}</span>
                                                </AuthAppRight>
                                            </AuthAppCard>
                                        ))}
                                    </AuthAppsList>
                                )}
                            </DetailBlock>

                            <Hairline />

                            <DetailBlock>
                                <SectionTitle>身份标识与时间</SectionTitle>
                                <InfoCard>
                                    <InfoRow>
                                        <span className="k">Profile ID</span>
                                        <CopyableCode
                                            type="button"
                                            onClick={() => handleCopy(profile.id, 'Profile ID')}
                                            title="点击复制"
                                        >
                                            {profile.id}
                                        </CopyableCode>
                                    </InfoRow>
                                    {profile.player && (
                                        <InfoRow>
                                            <span className="k">玩家 UUID</span>
                                            <CopyableCode
                                                type="button"
                                                onClick={() => handleCopy(profile.player!.uuid, '玩家 UUID')}
                                                title="点击复制"
                                            >
                                                {profile.player.uuid}
                                            </CopyableCode>
                                        </InfoRow>
                                    )}
                                    <InfoRow>
                                        <span className="k">所属账号状态</span>
                                        <span className="v">{STATUS_META[profile.user.status].label}</span>
                                    </InfoRow>
                                    <InfoRow>
                                        <span className="k">创建时间</span>
                                        <span className="v">{formatFullDateTime(profile.created_at)}</span>
                                    </InfoRow>
                                    <InfoRow>
                                        <span className="k">最近更新</span>
                                        <span className="v">{formatFullDateTime(profile.updated_at)}</span>
                                    </InfoRow>
                                </InfoCard>
                            </DetailBlock>
                        </DrawerBody>

                        <Hairline />

                        <DrawerFooter>
                            <FooterHint>所属：{profile.user.display_name || profile.user.username}</FooterHint>
                            <CompactBtn
                                type="button"
                                $variant="outline"
                                onClick={() =>
                                    onJumpToUserPage ? onJumpToUserPage(profile.user.id) : onOpenUser(profile.user.id)
                                }
                            >
                                转到用户 →
                            </CompactBtn>
                        </DrawerFooter>
                    </DrawerLayout>
                )}
            </AdminDrawer>

            <ModalWidget
                open={statusModalOpen}
                title="修改身份状态"
                description={profile ? `正在调整身份「${playerName}」的可用状态。` : undefined}
                confirmText={submitting ? '保存中...' : '确认修改'}
                confirmDisabled={submitting}
                danger={nextStatus === 'banned' || nextStatus === 'suspended'}
                onConfirm={handleSaveStatus}
                onCancel={() => {
                    if (!submitting) setStatusModalOpen(false)
                }}
            >
                <ModalForm>
                    <FieldGroup>
                        <label>目标状态</label>
                        <ModalSelect
                            value={nextStatus}
                            onChange={(e) => setNextStatus(e.target.value as ProfileStatus)}
                            disabled={submitting}
                        >
                            <option value="active">正常 (active)</option>
                            <option value="inactive">不活跃 (inactive)</option>
                            <option value="suspended">暂挂 (suspended)</option>
                            <option value="banned">封禁 (banned)</option>
                        </ModalSelect>
                    </FieldGroup>
                    <FieldGroup>
                        <label>状态理由（可选）</label>
                        <ModalTextarea
                            rows={3}
                            maxLength={500}
                            value={statusReason}
                            onChange={(e) => setStatusReason(e.target.value)}
                            placeholder="填写状态变更理由，将写入审计日志"
                            disabled={submitting}
                        />
                    </FieldGroup>
                </ModalForm>
            </ModalWidget>
        </>
    )
}

export default ProfileDetailDrawer

const DrawerLayout = styled.div`
    display: flex;
    flex-direction: column;
    gap: 18px;
    height: 100%;
    min-height: 0;
`

const DrawerBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 20px;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
`

const DrawerFooter = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-shrink: 0;
`

const FooterHint = styled.span`
    font-size: 12px;
    color: #8a8a93;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const DrawerHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
`

const TitleGroup = styled.div`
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

const TextMeta = styled.div`
    min-width: 0;

    h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: #242428;
    }

    p {
        margin: 2px 0 0;
        font-size: 12px;
        color: #8a8a93;
        font-family: var(--font-family-monospace);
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

    .v.muted {
        font-size: 13px;
        font-weight: 400;
        color: #6c6c75;
        text-align: right;
        word-break: break-word;
    }
`

const OwnerLink = styled.button`
    border: none;
    background: none;
    padding: 0;
    font-size: 13px;
    font-weight: 500;
    color: #242428;
    cursor: pointer;

    &:hover {
        color: #ea6c24;
    }
`

const StatusVal = styled.span<{ $color: string }>`
    font-size: 13px;
    font-weight: 500;
    color: ${(p) => p.$color};
    text-align: right;
    word-break: break-word;
`

const DetailBlock = styled.div`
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

const EmptyHint = styled.div`
    font-size: 12px;
    color: #8a8a93;
    padding: 4px 0;
`

const AuthAppsList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`

const AuthAppCard = styled.div`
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

const AuthAppLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
`

const AuthAppIcon = styled.div`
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

const AuthAppMeta = styled.div`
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

    .host {
        font-size: 11px;
        color: #8a8a93;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`

const AuthAppRight = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    flex-shrink: 0;

    .date-label {
        font-size: 10px;
        color: #a1a1aa;
    }

    .date {
        font-size: 12px;
        color: #6c6c75;
        font-variant-numeric: tabular-nums;
    }
`

const InfoCard = styled.div`
    background: #f7f7f9;
    border-radius: 8px;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
`

const InfoRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    .k {
        font-size: 12px;
        color: #8a8a93;
        flex-shrink: 0;
    }

    .v {
        font-size: 12px;
        color: #3f3f46;
    }
`

const CopyableCode = styled.button`
    border: none;
    background: transparent;
    padding: 2px 4px;
    border-radius: 4px;
    font-family: var(--font-family-monospace);
    font-size: 11px;
    color: #3f3f46;
    cursor: pointer;
    max-width: 310px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &:hover {
        background: #e7e7ec;
    }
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
