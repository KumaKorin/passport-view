import styled from '@emotion/styled'
import { useOtpCooldown } from '@hooks/useOtpCooldown'
import { DEFAULT_OAUTH_SCOPES } from '@maps/oauth.scope.map'
import type { AppItem } from '@schema/api/app/response.schema'
import type { AppCreateRequest, AppEditRequest, AppTransferRequest } from '@schema/app.schema'
import { StopIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import { OtpInput } from '@ui/OtpInput.ui'
import { SkeletonBox, SkeletonCircle, SkeletonText, SoftReveal } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import ModalWidget from '@widgets/common/Modal.widget'
import TipsWidget from '@widgets/common/Tips.widget'
import AppCardWidget, { ActionBtn } from '@widgets/dash/openplatform/AppCard.dash.widget'
import AppDetailWidget from '@widgets/dash/openplatform/AppDetail.dash.widget'
import AppInfoFormWidget from '@widgets/dash/openplatform/AppInfoForm.dash.widget'
import SecretDisplayWidget from '@widgets/dash/openplatform/SecretDisplay.dash.widget'
import TransferFormWidget from '@widgets/dash/openplatform/TransferForm.dash.widget'
import { useEffect, useState } from 'react'
import { FaCopy, FaEye, FaPen, FaPlus, FaRotate, FaTrashCan } from 'react-icons/fa6'
import { HiSwitchHorizontal } from 'react-icons/hi'

import { useOpenPlatformAPI } from './useOpenPlatformAPI'

type ModalType = 'create' | 'created' | 'edit' | 'transfer' | 'rotateSecret' | 'rotated' | 'detail' | 'delete' | null
type TransferTargetType = 'email' | 'userId'

const OpenPlatformFeature = () => {
    const {
        apps,
        loading,
        isMember,
        fetchAppList,
        createApp,
        editApp,
        transferApp,
        rotateSecret,
        readAppDetail,
        deleteApp
    } = useOpenPlatformAPI()
    const { showError, showToast } = useToast()

    const [modalType, setModalType] = useState<ModalType>(null)
    const [editingApp, setEditingApp] = useState<AppItem | null>(null)
    const [submitting, setSubmitting] = useState(false)

    // Create
    const [createSubjectType, setCreateSubjectType] = useState<'user' | 'profile'>('profile')
    const [createName, setCreateName] = useState('')
    const [createDesc, setCreateDesc] = useState('')
    const [createUrl, setCreateUrl] = useState('')
    const [createIcon, setCreateIcon] = useState('')
    const [createScopes, setCreateScopes] = useState<string[]>([...DEFAULT_OAUTH_SCOPES])
    const [createPairwise, setCreatePairwise] = useState(true)
    const [createCallbackUrls, setCreateCallbackUrls] = useState<string[]>([])
    const [createdAppId, setCreatedAppId] = useState('')
    const [createdSecret, setCreatedSecret] = useState('')

    // Edit
    const [editName, setEditName] = useState('')
    const [editDesc, setEditDesc] = useState('')
    const [editIcon, setEditIcon] = useState('')
    const [editAppUrl, setEditAppUrl] = useState('')
    const [editCallbackUrls, setEditCallbackUrls] = useState<string[]>([])
    const [editScopes, setEditScopes] = useState<string[]>([])

    // Transfer
    const [transferType, setTransferType] = useState<TransferTargetType>('email')
    const [transferValue, setTransferValue] = useState('')
    const [transferPassword, setTransferPassword] = useState('')

    // Rotate
    const [rotatedSecret, setRotatedSecret] = useState('')

    // Delete
    const [deletePhase, setDeletePhase] = useState<'confirm' | 'otp'>('confirm')
    const [deleteOtp, setDeleteOtp] = useState('')
    const [resendingDeleteOtp, setResendingDeleteOtp] = useState(false)
    const {
        remaining: deleteOtpCooldown,
        isCoolingDown: isDeleteOtpCoolingDown,
        startCooldown: startDeleteOtpCooldown,
        resetCooldown: resetDeleteOtpCooldown
    } = useOtpCooldown(60)

    useEffect(() => {
        fetchAppList()
    }, [fetchAppList])

    const closeModal = () => {
        if (submitting || resendingDeleteOtp) return
        setModalType(null)
        setEditingApp(null)
        setCreateSubjectType('profile')
        setCreateName('')
        setCreateDesc('')
        setCreateUrl('')
        setCreateIcon('')
        setCreateScopes([...DEFAULT_OAUTH_SCOPES])
        setCreatePairwise(true)
        setCreateCallbackUrls([])
        setCreatedAppId('')
        setCreatedSecret('')
        setEditName('')
        setEditDesc('')
        setEditIcon('')
        setEditAppUrl('')
        setEditCallbackUrls([])
        setEditScopes([])
        setTransferType('email')
        setTransferValue('')
        setTransferPassword('')
        setRotatedSecret('')
        setDeletePhase('confirm')
        setDeleteOtp('')
        resetDeleteOtpCooldown()
    }

    // ---- Create ----
    const handleCreateConfirm = async () => {
        if (!createName.trim() || !createDesc.trim() || !createUrl.trim()) {
            showError('请填写完整的应用信息')
            return
        }
        try {
            new URL(createUrl)
        } catch {
            showError('请输入有效的应用 URL')
            return
        }

        setSubmitting(true)
        const payload: AppCreateRequest = {
            subject_type: createSubjectType,
            name: createName.trim(),
            description: createDesc.trim(),
            url: new URL(createUrl).toString(),
            icon_url: createIcon.trim() || undefined,
            scopes: createScopes.length > 0 ? createScopes : [...DEFAULT_OAUTH_SCOPES],
            pairwise: createPairwise,
            callback_urls: createCallbackUrls.length > 0 ? createCallbackUrls : undefined
        }
        const res = await createApp(payload)
        setSubmitting(false)

        if (res.success && res.data) {
            setCreatedAppId(res.data.app_id)
            setCreatedSecret(res.data.secret)
            setModalType('created')
        } else {
            showError(res.message || '创建失败，请稍后重试')
        }
    }

    // ---- Edit ----
    const handleOpenEdit = (app: AppItem) => {
        setEditingApp(app)
        setEditName(app.name)
        setEditDesc(app.description ?? '')
        setEditIcon(app.app_icon ?? '')
        setEditAppUrl(app.app_url ?? '')
        const existingCallbackUrls = Array.isArray(app.callback_urls) ? app.callback_urls : []
        setEditCallbackUrls(existingCallbackUrls)
        setEditScopes(app.scopes.length > 0 ? app.scopes : [...DEFAULT_OAUTH_SCOPES])
        setModalType('edit')
    }

    const handleEditConfirm = async () => {
        if (!editingApp) return

        const patch: Record<string, unknown> = {}
        if (editName.trim() && editName.trim() !== editingApp.name) patch.name = editName.trim()
        if (editDesc.trim() && editDesc.trim() !== (editingApp.description ?? '')) patch.description = editDesc.trim()
        if (editIcon.trim() && editIcon.trim() !== (editingApp.app_icon ?? '')) patch.icon_url = editIcon.trim()
        if (editAppUrl.trim() && editAppUrl.trim() !== (editingApp.app_url ?? '')) {
            try {
                new URL(editAppUrl)
                patch.app_url = editAppUrl.trim()
            } catch {
                showError('请输入有效的应用 URL')
                return
            }
        }
        const existingCallbackUrls = Array.isArray(editingApp.callback_urls) ? editingApp.callback_urls : []
        const callbackUrlsChanged =
            JSON.stringify(existingCallbackUrls.slice().sort()) !== JSON.stringify(editCallbackUrls.slice().sort())
        if (callbackUrlsChanged) {
            patch.callback_urls = editCallbackUrls
        }

        const nextScopes = editScopes.length > 0 ? editScopes : [...DEFAULT_OAUTH_SCOPES]
        const scopesChanged =
            JSON.stringify(editingApp.scopes.slice().sort()) !== JSON.stringify(nextScopes.slice().sort())
        if (scopesChanged) {
            patch.scopes = nextScopes
        }

        if (Object.keys(patch).length === 0) {
            showError('没有检测到任何修改')
            return
        }

        setSubmitting(true)
        const res = await editApp(editingApp.id, { app_patch: patch } as AppEditRequest)
        setSubmitting(false)
        if (res.success) {
            showToast('应用信息已更新', { type: 'info' })
            closeModal()
        } else showError(res.message || '编辑失败，请稍后重试')
    }

    // ---- Transfer ----
    const handleOpenTransfer = (app: AppItem) => {
        setEditingApp(app)
        setTransferType('email')
        setTransferValue('')
        setModalType('transfer')
    }

    const handleTransferConfirm = async () => {
        if (!editingApp || !transferValue.trim()) {
            showError('请输入转移目标')
            return
        }
        if (!transferPassword.trim()) {
            showError('请输入密码以确认转移')
            return
        }
        setSubmitting(true)
        const payload: AppTransferRequest = {
            target: { type: transferType, value: transferValue.trim() },
            password: transferPassword.trim()
        }
        const res = await transferApp(editingApp.id, payload)
        setSubmitting(false)
        if (res.success) {
            showToast('应用已转移', { type: 'info' })
            closeModal()
        } else showError(res.message || '转移失败，请稍后重试')
    }

    // ---- Rotate Secret ----
    const handleOpenRotate = (app: AppItem) => {
        setEditingApp(app)
        setRotatedSecret('')
        setModalType('rotateSecret')
    }

    const handleRotateConfirm = async () => {
        if (!editingApp) return
        setSubmitting(true)
        const res = await rotateSecret(editingApp.id)
        setSubmitting(false)
        if (res.success && res.data) {
            setRotatedSecret(res.data.new_secret)
            setModalType('rotated')
        } else {
            showError(res.message || '轮换密钥失败，请稍后重试')
        }
    }

    // ---- Delete ----
    const handleOpenDelete = (app: AppItem) => {
        setEditingApp(app)
        setDeletePhase('confirm')
        setDeleteOtp('')
        resetDeleteOtpCooldown()
        setModalType('delete')
    }

    const handleDeleteConfirm = async () => {
        if (!editingApp) return
        if (deletePhase === 'otp' && !deleteOtp.trim()) {
            showError('请输入邮箱验证码')
            return
        }

        setSubmitting(true)
        const res = await deleteApp(editingApp.id, deletePhase === 'otp' ? deleteOtp.trim() : undefined)
        setSubmitting(false)

        if (res.success) {
            if (res.data && 'sent_otp' in res.data && res.data.sent_otp) {
                setDeletePhase('otp')
                startDeleteOtpCooldown(60)
                showToast('验证码已发送至您的邮箱，请输入验证码确认删除', { type: 'info' })
                return
            }

            showToast('应用已删除', { type: 'info' })
            closeModal()
        } else {
            showError(res.message || '删除失败，请稍后重试')
        }
    }

    const handleResendDeleteOtp = async () => {
        if (!editingApp || submitting || resendingDeleteOtp || isDeleteOtpCoolingDown) return

        setResendingDeleteOtp(true)
        try {
            const res = await deleteApp(editingApp.id)
            if (res.success) {
                if (res.data && 'sent_otp' in res.data && res.data.sent_otp) {
                    startDeleteOtpCooldown(60)
                    showToast('验证码已重新发送至您的邮箱', { type: 'info' })
                } else {
                    showToast('应用已删除', { type: 'info' })
                    closeModal()
                }
            } else {
                showError(res.message || '重新发送验证码失败，请稍后重试')
            }
        } finally {
            setResendingDeleteOtp(false)
        }
    }

    // ---- Detail ----
    const handleOpenDetail = async (app: AppItem) => {
        setEditingApp(app)
        setModalType('detail')
        const res = await readAppDetail(app.id)
        if (res.success && res.data) {
            setEditingApp(res.data)
        }
    }

    return (
        <Wrapper>
            <TipsWidget
                message={
                    <>
                        开放平台目前采用非标准鉴权（接入文档暂未上线），支持第三方服务快速接入 Passport
                        统一身份认证。Node.js 开发者可参考官方 SDK：
                        <a
                            href="https://github.com/MIAOMC-Server/passport-node-sdk"
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--color-primary-500)', textDecoration: 'underline' }}
                        >
                            passport-node-sdk
                        </a>
                    </>
                }
                float={false}
                style={{ marginBottom: '32px' }}
            />

            <Container>
                <HeaderRow>
                    <div>
                        <Title>开放平台</Title>
                        <SubTitle>管理您的接入应用，共 {apps.length} 个应用</SubTitle>
                    </div>
                    {!isMember && (
                        <CreateBtn variant="primary" onClick={() => setModalType('create')} disabled={loading}>
                            <FaPlus />
                            创建应用
                        </CreateBtn>
                    )}
                </HeaderRow>

                {loading && apps.length === 0 ? (
                    <AppGrid>
                        {[0, 1, 2].map((idx) => (
                            <SkeletonAppCard key={idx}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <SkeletonCircle $size="48px" $radius="12px" />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                                        <SkeletonText $width="120px" $height="16px" />
                                        <SkeletonBox $width="140px" $height="20px" $radius="6px" />
                                    </div>
                                </div>
                                <SkeletonText $width="100%" $height="14px" style={{ marginTop: '14px' }} />
                                <SkeletonText $width="72%" $height="14px" />
                            </SkeletonAppCard>
                        ))}
                    </AppGrid>
                ) : apps.length === 0 ? (
                    <SoftReveal>
                        {isMember ? (
                            <NoPermissionState>
                                <StopIcon bg="gray" />
                                <h3>当前没有权限创建 App</h3>
                                <p>请联系管理员</p>
                            </NoPermissionState>
                        ) : (
                            <EmptyState>暂无应用，点击上方按钮创建您的第一个应用</EmptyState>
                        )}
                    </SoftReveal>
                ) : (
                    <SoftReveal>
                        <AppGrid>
                            {apps.map((app) => (
                                <AppCardWidget
                                    key={app.id}
                                    app={app}
                                    actions={
                                        <>
                                            <ActionBtn
                                                variant="ghost"
                                                title="应用信息"
                                                onClick={() => handleOpenDetail(app)}
                                                disabled={loading || submitting}
                                            >
                                                <FaEye />
                                            </ActionBtn>
                                            <ActionBtn
                                                variant="ghost"
                                                title="应用配置"
                                                onClick={() => handleOpenEdit(app)}
                                                disabled={loading || submitting}
                                            >
                                                <FaPen />
                                            </ActionBtn>
                                            <ActionBtn
                                                variant="ghost"
                                                title="轮换密钥"
                                                onClick={() => handleOpenRotate(app)}
                                                disabled={loading || submitting}
                                            >
                                                <FaRotate />
                                            </ActionBtn>
                                            <ActionBtn
                                                variant="ghost"
                                                title="转移所有权"
                                                onClick={() => handleOpenTransfer(app)}
                                                disabled={loading || submitting}
                                            >
                                                <HiSwitchHorizontal />
                                            </ActionBtn>
                                            <ActionBtn
                                                variant="dangerGhost"
                                                title="删除应用"
                                                onClick={() => handleOpenDelete(app)}
                                                disabled={loading || submitting}
                                            >
                                                <FaTrashCan />
                                            </ActionBtn>
                                        </>
                                    }
                                />
                            ))}
                        </AppGrid>
                    </SoftReveal>
                )}
            </Container>

            {/* ---- Create Modal ---- */}
            <ModalWidget
                open={modalType === 'create'}
                title="创建应用"
                wide
                confirmText={submitting ? '创建中...' : '创建'}
                cancelText="取消"
                confirmDisabled={submitting || !(createName.trim() && createDesc.trim() && createUrl.trim())}
                closeOnOverlayClick={false}
                onConfirm={handleCreateConfirm}
                onCancel={closeModal}
            >
                <AppInfoFormWidget
                    mode="create"
                    subjectType={createSubjectType}
                    onSubjectTypeChange={setCreateSubjectType}
                    name={createName}
                    onNameChange={setCreateName}
                    desc={createDesc}
                    onDescChange={setCreateDesc}
                    url={createUrl}
                    onUrlChange={setCreateUrl}
                    icon={createIcon}
                    onIconChange={setCreateIcon}
                    scopes={createScopes}
                    onScopesChange={setCreateScopes}
                    pairwise={createPairwise}
                    onPairwiseChange={setCreatePairwise}
                    callbackUrls={createCallbackUrls}
                    onCallbackUrlsChange={setCreateCallbackUrls}
                    disabled={submitting}
                />
            </ModalWidget>

            {/* ---- Created Secret Modal ---- */}
            <ModalWidget
                open={modalType === 'created'}
                title="应用创建成功"
                confirmText="我已保存"
                closeOnOverlayClick={false}
                onConfirm={closeModal}
                onCancel={closeModal}
            >
                <CreatedBody>
                    <AppIdRow>
                        <AppIdLabel>App ID</AppIdLabel>
                        <AppIdValue title={createdAppId}>{createdAppId}</AppIdValue>
                        <CopySmallBtn
                            onClick={() => {
                                navigator.clipboard.writeText(createdAppId)
                                showToast('App ID 已复制', { type: 'info' })
                            }}
                            title="复制 App ID"
                        >
                            <FaCopy />
                        </CopySmallBtn>
                    </AppIdRow>
                    <SecretDisplayWidget label="请立即保存以下密钥，关闭后将无法再次查看" secret={createdSecret} />
                </CreatedBody>
            </ModalWidget>

            {/* ---- Edit Modal ---- */}
            <ModalWidget
                open={modalType === 'edit'}
                title="应用配置"
                wide
                confirmText={submitting ? '保存中...' : '保存配置'}
                cancelText="取消"
                confirmDisabled={submitting}
                closeOnOverlayClick={false}
                onConfirm={handleEditConfirm}
                onCancel={closeModal}
            >
                <AppInfoFormWidget
                    mode="edit"
                    name={editName}
                    onNameChange={setEditName}
                    desc={editDesc}
                    onDescChange={setEditDesc}
                    url={editAppUrl}
                    onUrlChange={setEditAppUrl}
                    icon={editIcon}
                    onIconChange={setEditIcon}
                    callbackUrls={editCallbackUrls}
                    onCallbackUrlsChange={setEditCallbackUrls}
                    scopes={editScopes}
                    onScopesChange={setEditScopes}
                    disabled={submitting}
                />
            </ModalWidget>

            {/* ---- Transfer Modal ---- */}
            <ModalWidget
                open={modalType === 'transfer'}
                title="转移应用"
                description={`将应用「${editingApp?.name ?? ''}」转移给其他用户。转移后您将失去对该应用的管理权限。`}
                confirmText={submitting ? '转移中...' : '确认转移'}
                cancelText="取消"
                danger
                confirmDisabled={submitting || !transferValue.trim()}
                closeOnOverlayClick={false}
                onConfirm={handleTransferConfirm}
                onCancel={closeModal}
            >
                <TransferFormWidget
                    type={transferType}
                    onTypeChange={setTransferType}
                    value={transferValue}
                    onValueChange={setTransferValue}
                    password={transferPassword}
                    onPasswordChange={setTransferPassword}
                    disabled={submitting}
                />
            </ModalWidget>

            {/* ---- Rotate Secret Confirm Modal ---- */}
            <ModalWidget
                open={modalType === 'rotateSecret'}
                title="轮换密钥"
                description={`确认轮换应用「${editingApp?.name ?? ''}」的密钥？轮换后旧密钥将立即失效。`}
                confirmText={submitting ? '轮换中...' : '确认轮换'}
                cancelText="取消"
                danger
                confirmDisabled={submitting}
                closeOnOverlayClick={false}
                onConfirm={handleRotateConfirm}
                onCancel={closeModal}
            />

            {/* ---- Rotated Secret Modal ---- */}
            <ModalWidget
                open={modalType === 'rotated'}
                title="密钥轮换成功"
                confirmText="我已保存"
                closeOnOverlayClick={false}
                onConfirm={closeModal}
                onCancel={closeModal}
            >
                <SecretDisplayWidget label="新密钥（请立即保存，关闭后将无法再次查看）" secret={rotatedSecret} />
            </ModalWidget>

            {/* ---- Delete Confirm Modal ---- */}
            <ModalWidget
                open={modalType === 'delete'}
                title={deletePhase === 'otp' ? '输入邮箱验证码确认删除' : '删除应用'}
                description={
                    deletePhase === 'otp'
                        ? `系统已向您的绑定邮箱发送验证码，请输入验证码以永久删除应用「${editingApp?.name ?? ''}」。`
                        : `确认删除应用「${editingApp?.name ?? ''}」？此操作不可撤销，应用的所有授权关系和数据将被永久删除。`
                }
                confirmText={submitting ? '处理中...' : '确认删除'}
                cancelText="取消"
                danger
                confirmDisabled={submitting || resendingDeleteOtp || (deletePhase === 'otp' && !deleteOtp.trim())}
                closeOnOverlayClick={false}
                onConfirm={handleDeleteConfirm}
                onCancel={closeModal}
            >
                {deletePhase === 'otp' ? (
                    <OtpInput
                        type="text"
                        value={deleteOtp}
                        placeholder="请输入邮箱验证码"
                        onChange={(e) => setDeleteOtp(e.target.value)}
                        disabled={submitting}
                        cooldown={deleteOtpCooldown}
                        resending={resendingDeleteOtp}
                        onResend={handleResendDeleteOtp}
                        autoFocus
                    />
                ) : null}
            </ModalWidget>

            {/* ---- Detail Modal ---- */}
            <ModalWidget
                open={modalType === 'detail'}
                title="应用信息"
                wide
                hideActions
                closeOnOverlayClick={true}
                onConfirm={closeModal}
                onCancel={closeModal}
            >
                {editingApp && <AppDetailWidget app={editingApp} />}
            </ModalWidget>
        </Wrapper>
    )
}

export default OpenPlatformFeature

// ============================================================
// Styled Components
// ============================================================

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    flex: 1;
    width: 100%;
    height: 100%;
    margin: 32px;
    max-width: calc(100% - 64px);
    box-sizing: border-box;
`

const Container = styled.div`
    height: 100%;
    gap: 32px;
    display: flex;
    flex-direction: column;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 10px var(--color-shadow);
`

const HeaderRow = styled.div`
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
    width: 100%;
`

const Title = styled.h2`
    font-size: var(--font-size-xmedium);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin: 0;
`

const SubTitle = styled.p`
    margin: 8px 0 0;
    font-size: var(--font-size-small);
    color: var(--color-font-secondary);
`

const CreateBtn = styled(Button)`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 20px;
    font-size: var(--font-size-small);
    flex-shrink: 0;
`

const EmptyState = styled.p`
    text-align: center;
    color: var(--color-font-secondary);
    font-size: var(--font-size-regular);
    padding: 48px 0;
    margin: 0;
`

const NoPermissionState = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 56px 24px 64px;

    h3 {
        margin: 24px 0 8px;
        font-size: var(--font-size-large);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-regular);
    }

    p {
        margin: 0;
        font-size: var(--font-size-regular);
        color: var(--color-font-secondary);
    }
`

const AppGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-bottom: 8px;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }
    @media (max-width: 560px) {
        grid-template-columns: 1fr;
    }
`

const SkeletonAppCard = styled.div`
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    background-color: var(--color-card-secondary-bg);
    border-radius: 12px;
    border: 1px solid var(--color-card-border);
`

const CreatedBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`

const AppIdRow = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    background-color: var(--color-card-secondary-bg);
    border-radius: 8px;
    border: 1px solid var(--color-label-border);
`

const AppIdLabel = styled.span`
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    color: var(--color-font-secondary);
    flex-shrink: 0;
`

const AppIdValue = styled.code`
    flex: 1;
    font-size: 13px;
    line-height: 1.4;
    font-family: var(--font-family-monospace);
    color: var(--color-font-regular);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const CopySmallBtn = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    background: transparent;
    border: none;
    color: var(--color-font-secondary);
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s ease;

    &:hover {
        color: var(--color-primary-500);
        background-color: var(--color-primary-selected);
    }
`
