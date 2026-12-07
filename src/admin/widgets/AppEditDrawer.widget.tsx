import { AdminDrawer, CompactBtn, DrawerCloseBtn, Hairline } from '@admin/components/AdminShared'
import { extractHostname, isSensitiveScope } from '@admin/utils/format'
import { adminDeleteAppRequest, adminUpdateAppRequest } from '@apis/admin.api'
import { useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { OAUTH_SCOPE_OPTIONS, resolveOAuthScopeMutex } from '@maps/oauth.scope.map'
import type { AdminUpdateAppBody } from '@schema/admin.schema'
import type { AdminAppsListResponse } from '@schema/api/admin/response.schema'
import { useToast } from '@ui/Toast.ui'
import ModalWidget from '@widgets/common/Modal.widget'
import { useEffect, useMemo, useState } from 'react'

export type AdminAppListItem = AdminAppsListResponse['items'][number]
type EditableAppStatus = 'active' | 'inactive' | 'suspended'

export interface AppEditDrawerProps {
    app: AdminAppListItem | null
    onClose: () => void
    onUpdated: () => void
    onOpenOwner?: (userId: string) => void
}

const arraysEqual = (a: string[], b: string[]): boolean => {
    if (a.length !== b.length) return false
    return a.every((v, i) => v === b[i])
}

const AppEditDrawer = ({ app, onClose, onUpdated, onOpenOwner }: AppEditDrawerProps) => {
    const { user: operator } = useUserSession()
    const { showInfo, showError } = useToast()

    const isOwner = operator?.global_role === 'owner'
    const isDeleted = app?.status === 'deleted'
    const canModifyApp = Boolean(app && !isDeleted && (isOwner || (!app.is_internal && app.created_by !== null)))

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [appUrl, setAppUrl] = useState('')
    const [iconUrl, setIconUrl] = useState('')
    const [status, setStatus] = useState<EditableAppStatus>('active')
    const [isInternal, setIsInternal] = useState(false)
    const [callbacksText, setCallbacksText] = useState('')
    const [scopes, setScopes] = useState<string[]>([])

    const [saving, setSaving] = useState(false)
    const [deleteModalOpen, setDeleteModalOpen] = useState(false)
    const [deleteReason, setDeleteReason] = useState('')
    const [deleting, setDeleting] = useState(false)

    useEffect(() => {
        if (!app) return
        setName(app.name)
        setDescription(app.description ?? '')
        setAppUrl(app.app_url ?? '')
        setIconUrl(app.app_icon ?? '')
        setStatus(app.status === 'deleted' ? 'inactive' : app.status)
        setIsInternal(app.is_internal)
        setCallbacksText(app.callback_urls.join('\n'))
        setScopes([...app.scopes])
        setDeleteReason('')
    }, [app])

    const parsedCallbacks = useMemo(
        () =>
            callbacksText
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean),
        [callbacksText]
    )

    const diffPayload = useMemo<AdminUpdateAppBody | null>(() => {
        if (!app || isDeleted) return null
        const payload: Partial<AdminUpdateAppBody> = {}

        if (status !== app.status) payload.status = status
        if (isOwner && isInternal !== app.is_internal) payload.is_internal = isInternal
        if (name.trim() && name.trim() !== app.name) payload.name = name.trim()
        if (description.trim() !== (app.description ?? '')) {
            if (description.trim()) payload.description = description.trim()
        }
        if (appUrl.trim() !== (app.app_url ?? '')) {
            if (appUrl.trim()) payload.app_url = appUrl.trim()
        }
        const trimmedIcon = iconUrl.trim()
        if (trimmedIcon !== (app.app_icon ?? '')) {
            payload.icon_url = trimmedIcon || null
        }
        if (!arraysEqual(parsedCallbacks, app.callback_urls)) {
            payload.callback_urls = parsedCallbacks
        }
        const sortedNew = [...scopes].sort()
        const sortedOld = [...app.scopes].sort()
        if (!arraysEqual(sortedNew, sortedOld)) {
            payload.scopes = scopes
        }

        return Object.keys(payload).length > 0 ? (payload as AdminUpdateAppBody) : null
    }, [app, isDeleted, status, isOwner, isInternal, name, description, appUrl, iconUrl, parsedCallbacks, scopes])

    const handleToggleScope = (value: string) => {
        if (!canModifyApp) return
        setScopes((prev) => resolveOAuthScopeMutex(prev, value))
    }

    const handleSave = async () => {
        if (!app || !diffPayload || saving) return

        // Basic URL validation before request
        const urlCheck = (u: string) => /^https?:\/\/.+/.test(u)
        if (diffPayload.app_url && !urlCheck(diffPayload.app_url)) {
            showError('应用主页 URL 必须以 http:// 或 https:// 开头')
            return
        }
        if (diffPayload.icon_url && !urlCheck(diffPayload.icon_url)) {
            showError('应用图标 URL 必须以 http:// 或 https:// 开头')
            return
        }
        if (diffPayload.callback_urls?.some((u) => !urlCheck(u))) {
            showError('所有回调白名单 URL 必须以 http:// 或 https:// 开头')
            return
        }

        setSaving(true)
        try {
            const res = await adminUpdateAppRequest(app.id, diffPayload)
            if (res.success) {
                showInfo(diffPayload.scopes ? '应用已保存，由于 Scopes 变更已自动吊销既有授权' : '应用配置已保存')
                onUpdated()
                onClose()
            } else {
                showError(res.message || '保存应用配置失败')
            }
        } finally {
            setSaving(false)
        }
    }

    const handleConfirmDelete = async () => {
        if (!app || deleting) return
        setDeleting(true)
        try {
            const res = await adminDeleteAppRequest(
                app.id,
                deleteReason.trim() ? { reason: deleteReason.trim() } : undefined
            )
            if (res.success) {
                showInfo(`已强制删除应用「${app.name}」`)
                setDeleteModalOpen(false)
                onUpdated()
                onClose()
            } else {
                showError(res.message || '强制删除应用失败')
            }
        } finally {
            setDeleting(false)
        }
    }

    return (
        <>
            <AdminDrawer open={Boolean(app)} onClose={onClose} width={540}>
                {app && (
                    <DrawerLayout>
                        <DrawerHeader>
                            <HeaderTitles>
                                <h3>{app.name}</h3>
                                <p>
                                    {extractHostname(app.app_url)} · 归属{' '}
                                    {app.created_by ? (
                                        onOpenOwner ? (
                                            <OwnerInlineLink
                                                type="button"
                                                onClick={() => onOpenOwner(app.created_by!.id)}
                                            >
                                                {app.created_by.display_name || app.created_by.username} ›
                                            </OwnerInlineLink>
                                        ) : (
                                            app.created_by.display_name || app.created_by.username
                                        )
                                    ) : (
                                        '系统 / 无归属'
                                    )}
                                </p>
                            </HeaderTitles>
                            <DrawerCloseBtn type="button" onClick={onClose} title="关闭 (Esc)">
                                ✕
                            </DrawerCloseBtn>
                        </DrawerHeader>

                        <FormBody>
                            {isDeleted && <ReadonlyBanner>该应用已被软删除，仅支持只读查看。</ReadonlyBanner>}
                            {!isDeleted && !canModifyApp && (
                                <ReadonlyBanner>官方内部应用或无归属应用仅限 Owner 进行编辑与删除。</ReadonlyBanner>
                            )}

                            <TwoColRow>
                                <FieldGroup>
                                    <label>状态</label>
                                    <FieldSelect
                                        value={status}
                                        disabled={!canModifyApp || saving}
                                        onChange={(e) => setStatus(e.target.value as EditableAppStatus)}
                                    >
                                        <option value="active">正常 (active)</option>
                                        <option value="inactive">不活跃 (inactive)</option>
                                        <option value="suspended">暂挂 (suspended)</option>
                                    </FieldSelect>
                                </FieldGroup>

                                <FieldGroup>
                                    <label>类型{!isOwner ? '（仅 Owner 可改）' : ''}</label>
                                    <FieldSelect
                                        value={isInternal ? 'internal' : 'third_party'}
                                        disabled={!canModifyApp || !isOwner || saving}
                                        onChange={(e) => setIsInternal(e.target.value === 'internal')}
                                    >
                                        <option value="third_party">第三方应用</option>
                                        <option value="internal">官方内部应用</option>
                                    </FieldSelect>
                                </FieldGroup>
                            </TwoColRow>

                            <TwoColRow>
                                <FieldGroup>
                                    <label>应用名称</label>
                                    <FieldInput
                                        value={name}
                                        maxLength={100}
                                        disabled={!canModifyApp || saving}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="应用名称"
                                    />
                                </FieldGroup>
                                <FieldGroup>
                                    <label>应用主页 URL</label>
                                    <FieldInput
                                        value={appUrl}
                                        disabled={!canModifyApp || saving}
                                        onChange={(e) => setAppUrl(e.target.value)}
                                        placeholder="https://example.com"
                                    />
                                </FieldGroup>
                            </TwoColRow>

                            <FieldGroup>
                                <label>应用描述</label>
                                <FieldInput
                                    value={description}
                                    maxLength={500}
                                    disabled={!canModifyApp || saving}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="一句话描述应用用途"
                                />
                            </FieldGroup>

                            <FieldGroup>
                                <label>图标 URL（可选，留空清除）</label>
                                <FieldInput
                                    value={iconUrl}
                                    disabled={!canModifyApp || saving}
                                    onChange={(e) => setIconUrl(e.target.value)}
                                    placeholder="https://example.com/icon.png"
                                />
                            </FieldGroup>

                            <FieldGroup>
                                <label>回调白名单（每行一条 http/https URL，最多 20 条）</label>
                                <FieldTextarea
                                    rows={3}
                                    value={callbacksText}
                                    disabled={!canModifyApp || saving}
                                    onChange={(e) => setCallbacksText(e.target.value)}
                                    placeholder="https://example.com/callback"
                                />
                            </FieldGroup>

                            <FieldGroup>
                                <label>权限 Scopes（变更将撤销全部既有授权）</label>
                                <ScopesList>
                                    {OAUTH_SCOPE_OPTIONS.map((opt) => {
                                        const checked = scopes.includes(opt.value)
                                        const sensitive = isSensitiveScope(opt.value)
                                        return (
                                            <ScopeRow
                                                key={opt.value}
                                                $disabled={!canModifyApp || saving}
                                                onClick={() => handleToggleScope(opt.value)}
                                            >
                                                <ScopeLeft>
                                                    <ScopeCheck $checked={checked}>{checked ? '✓' : ''}</ScopeCheck>
                                                    <span className="code">{opt.value}</span>
                                                </ScopeLeft>
                                                {sensitive && <SensitiveTag>敏感</SensitiveTag>}
                                            </ScopeRow>
                                        )
                                    })}
                                </ScopesList>
                            </FieldGroup>
                        </FormBody>

                        <Hairline />

                        <DrawerFooter>
                            <FooterLeft>
                                <CompactBtn
                                    type="button"
                                    $variant="dangerText"
                                    disabled={!canModifyApp || saving}
                                    onClick={() => setDeleteModalOpen(true)}
                                >
                                    强制删除应用
                                </CompactBtn>
                                {app.created_by && onOpenOwner && (
                                    <CompactBtn
                                        type="button"
                                        $variant="outline"
                                        onClick={() => onOpenOwner(app.created_by!.id)}
                                    >
                                        转到用户 →
                                    </CompactBtn>
                                )}
                            </FooterLeft>
                            <FooterRight>
                                <CompactBtn type="button" $variant="outline" onClick={onClose} disabled={saving}>
                                    取消
                                </CompactBtn>
                                <CompactBtn
                                    type="button"
                                    $variant="primary"
                                    disabled={!canModifyApp || !diffPayload || saving}
                                    onClick={handleSave}
                                >
                                    {saving ? '保存中...' : '保存'}
                                </CompactBtn>
                            </FooterRight>
                        </DrawerFooter>
                    </DrawerLayout>
                )}
            </AdminDrawer>

            <ModalWidget
                open={deleteModalOpen}
                title="强制删除应用"
                description={
                    app
                        ? `确认强制删除应用「${app.name}」？此操作会软删除应用并立即终止该应用的授权接入，且写入管理员审计日志。`
                        : undefined
                }
                confirmText={deleting ? '删除中...' : '确认强制删除'}
                confirmDisabled={deleting}
                danger
                onConfirm={handleConfirmDelete}
                onCancel={() => {
                    if (!deleting) setDeleteModalOpen(false)
                }}
            >
                <FieldGroup>
                    <label>删除原因（可选，写入审计日志）</label>
                    <FieldTextarea
                        rows={3}
                        maxLength={500}
                        value={deleteReason}
                        onChange={(e) => setDeleteReason(e.target.value)}
                        placeholder="如：违规滥用授权接口 / 长期废弃下线"
                        disabled={deleting}
                    />
                </FieldGroup>
            </ModalWidget>
        </>
    )
}

export default AppEditDrawer

const DrawerLayout = styled.div`
    display: flex;
    flex-direction: column;
    gap: 18px;
    height: 100%;
    min-height: 0;
`

const DrawerHeader = styled.div`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    flex-shrink: 0;
`

const HeaderTitles = styled.div`
    min-width: 0;

    h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: #242428;
    }

    p {
        margin: 3px 0 0;
        font-size: 12px;
        color: #8a8a93;
    }
`

const FormBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
    padding-right: 4px;
`

const ReadonlyBanner = styled.div`
    background: rgba(245, 158, 11, 0.12);
    color: #b0590a;
    font-size: 12px;
    padding: 9px 12px;
    border-radius: 8px;
`

const TwoColRow = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;

    @media (max-width: 520px) {
        grid-template-columns: 1fr;
    }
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

const FieldInput = styled.input`
    height: 34px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: #f7f7f9;
    font-size: 13px;
    color: #242428;
    outline: none;
    box-sizing: border-box;
    width: 100%;

    &:focus {
        border-color: #ea6c24;
        background: #ffffff;
    }

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }
`

const FieldSelect = styled.select`
    height: 34px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: #f7f7f9;
    font-size: 13px;
    color: #242428;
    outline: none;
    box-sizing: border-box;
    width: 100%;

    &:focus {
        border-color: #ea6c24;
        background: #ffffff;
    }

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }
`

const FieldTextarea = styled.textarea`
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: #f7f7f9;
    font-size: 12px;
    line-height: 1.6;
    color: #3f3f46;
    font-family: var(--font-family-monospace);
    resize: vertical;
    outline: none;
    box-sizing: border-box;
    width: 100%;

    &:focus {
        border-color: #ea6c24;
        background: #ffffff;
    }

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }
`

const ScopesList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
`

const ScopeRow = styled.div<{ $disabled: boolean }>`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 5px 2px;
    cursor: ${(p) => (p.$disabled ? 'not-allowed' : 'pointer')};
    opacity: ${(p) => (p.$disabled ? 0.6 : 1)};
    user-select: none;
`

const ScopeLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;

    .code {
        font-size: 13px;
        color: #3f3f46;
    }
`

const ScopeCheck = styled.span<{ $checked: boolean }>`
    width: 15px;
    height: 15px;
    border-radius: 4px;
    border: 1px solid ${(p) => (p.$checked ? '#ea6c24' : '#dcdce1')};
    background: ${(p) => (p.$checked ? '#ea6c24' : '#ffffff')};
    color: #ffffff;
    font-size: 10px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.15s ease;
`

const SensitiveTag = styled.span`
    font-size: 11px;
    font-weight: 500;
    color: #b0590a;
`

const DrawerFooter = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-shrink: 0;
    flex-wrap: wrap;
`

const FooterLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
`

const OwnerInlineLink = styled.button`
    border: none;
    background: none;
    padding: 0;
    font-size: 12px;
    font-weight: 500;
    color: #3f3f46;
    cursor: pointer;

    &:hover {
        color: #ea6c24;
    }
`

const FooterRight = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
`
