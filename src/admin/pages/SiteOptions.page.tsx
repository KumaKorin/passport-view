import { CompactBtn, Hairline, SurfaceCard } from '@admin/components/AdminShared'
import { adminListSiteOptionsRequest, adminUpdateSiteOptionRequest } from '@apis/admin.api'
import { useSiteConfig } from '@context/SiteConfig.context'
import styled from '@emotion/styled'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import type { SiteOptionKey } from '@passport-types/siteoptions.type'
import type { AdminSiteOptionsListResponse } from '@schema/api/admin/response.schema'
import MarkdownText from '@ui/MarkdownText.ui'
import { SkeletonBox } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { useCallback, useEffect, useMemo, useState } from 'react'

type SectionId = 'brand' | 'landing' | 'announcement' | 'access'
type SiteOptionItem = AdminSiteOptionsListResponse[number]
type DraftValues = Record<SiteOptionKey, string | boolean>

const DEFAULT_FALLBACK: DraftValues = {
    'site.brand.title': 'MIAOMC Passport',
    'site.brand.description': '',
    'site.brand.logoUrl': '',
    'site.brand.announcement': '',
    'site.landing.heroSubtitle': '一个账号即可访问',
    'site.landing.heroTitle': '所有 MIAOMC 服务',
    'site.landing.heroDescription':
        '安全、可信的 MIAOMC 统一鉴权服务。\n使用统一控制台来畅游生态，构建并管理您的身份。',
    'site.account.allowRegistrationDirectly': false
}

const SiteOptionsPage = () => {
    useDocumentTitle('站务运维')
    const { showInfo, showError } = useToast()
    const { refresh: refreshSiteConfig } = useSiteConfig()

    const [activeSection, setActiveSection] = useState<SectionId>('brand')
    const [itemsMap, setItemsMap] = useState<Partial<Record<SiteOptionKey, SiteOptionItem>>>({})
    const [initialDraft, setInitialDraft] = useState<DraftValues>(DEFAULT_FALLBACK)
    const [draft, setDraft] = useState<DraftValues>(DEFAULT_FALLBACK)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const loadOptions = useCallback(async () => {
        setLoading(true)
        try {
            const res = await adminListSiteOptionsRequest()
            if (res.success && res.data) {
                const map: Partial<Record<SiteOptionKey, SiteOptionItem>> = {}
                const nextDraft: DraftValues = { ...DEFAULT_FALLBACK }
                for (const opt of res.data) {
                    const key = opt.key as SiteOptionKey
                    map[key] = opt
                    if (key === 'site.account.allowRegistrationDirectly') {
                        nextDraft[key] = Boolean(opt.value)
                    } else {
                        nextDraft[key] = typeof opt.value === 'string' ? opt.value : String(opt.value ?? '')
                    }
                }
                setItemsMap(map)
                setInitialDraft(nextDraft)
                setDraft(nextDraft)
            } else {
                showError(res.message || '加载站点配置失败')
            }
        } finally {
            setLoading(false)
        }
    }, [showError])

    useEffect(() => {
        loadOptions()
    }, [loadOptions])

    const changedKeys = useMemo(() => {
        const keys = Object.keys(draft) as SiteOptionKey[]
        return keys.filter((k) => draft[k] !== initialDraft[k])
    }, [draft, initialDraft])

    const isDefaultVal = (key: SiteOptionKey): boolean => {
        const meta = itemsMap[key]
        if (!meta) return true
        return draft[key] === meta.default_value
    }

    const handleResetField = (key: SiteOptionKey) => {
        const meta = itemsMap[key]
        if (!meta) return
        setDraft((prev) => ({ ...prev, [key]: meta.default_value }))
    }

    const handleScrollTo = (id: SectionId) => {
        setActiveSection(id)
        const el = document.getElementById(`site-opt-${id}`)
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    }

    const handleSave = async () => {
        if (changedKeys.length === 0 || saving) return

        const logoUrl = String(draft['site.brand.logoUrl']).trim()
        if (logoUrl && !/^https?:\/\/.+/.test(logoUrl)) {
            showError('Logo URL 需为空或以 http:// / https:// 开头')
            return
        }

        setSaving(true)
        try {
            let failedCount = 0
            for (const key of changedKeys) {
                const value = typeof draft[key] === 'string' ? (draft[key] as string).trim() : draft[key]
                const res = await adminUpdateSiteOptionRequest(key, { value })
                if (!res.success) {
                    failedCount++
                    showError(`保存 ${key} 失败：${res.message || '未知错误'}`)
                }
            }

            const savedCount = changedKeys.length - failedCount
            if (failedCount === 0) {
                showInfo(`已保存 ${changedKeys.length} 项站点配置并刷新缓存`)
            }
            if (savedCount > 0) {
                await Promise.all([loadOptions(), refreshSiteConfig()])
            } else {
                await loadOptions()
            }
        } finally {
            setSaving(false)
        }
    }

    const announcementPreview = String(draft['site.brand.announcement'] || '').trim()

    return (
        <PageWrap>
            <PageTitle>站务运维</PageTitle>

            <SplitLayout>
                <LeftNav>
                    <NavLinkBtn
                        type="button"
                        $active={activeSection === 'brand'}
                        onClick={() => handleScrollTo('brand')}
                    >
                        <NavBar $active={activeSection === 'brand'} />
                        <span>品牌标识</span>
                    </NavLinkBtn>
                    <NavLinkBtn
                        type="button"
                        $active={activeSection === 'landing'}
                        onClick={() => handleScrollTo('landing')}
                    >
                        <NavBar $active={activeSection === 'landing'} />
                        <span>首页文案</span>
                    </NavLinkBtn>
                    <NavLinkBtn
                        type="button"
                        $active={activeSection === 'announcement'}
                        onClick={() => handleScrollTo('announcement')}
                    >
                        <NavBar $active={activeSection === 'announcement'} />
                        <span>全站公告</span>
                    </NavLinkBtn>
                    <NavLinkBtn
                        type="button"
                        $active={activeSection === 'access'}
                        onClick={() => handleScrollTo('access')}
                    >
                        <NavBar $active={activeSection === 'access'} />
                        <span>账号与准入</span>
                    </NavLinkBtn>
                </LeftNav>

                <OptionsCard>
                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
                            <SkeletonBox $height="150px" $radius="8px" />
                            <SkeletonBox $height="120px" $radius="8px" />
                            <SkeletonBox $height="64px" $radius="8px" />
                        </div>
                    ) : (
                        <>
                            {/* Section 1: 品牌标识 */}
                            <SectionBlock id="site-opt-brand">
                                <SectionTitle>品牌标识</SectionTitle>

                                <OptionRow>
                                    <OptionLabel>
                                        <span className="name">站点标题</span>
                                        <span className="key">site.brand.title</span>
                                    </OptionLabel>
                                    <OptionInput
                                        type="text"
                                        maxLength={100}
                                        value={String(draft['site.brand.title'])}
                                        onChange={(e) =>
                                            setDraft((prev) => ({ ...prev, 'site.brand.title': e.target.value }))
                                        }
                                        placeholder="MIAOMC Passport"
                                        disabled={saving}
                                    />
                                    {!isDefaultVal('site.brand.title') && (
                                        <ResetLink type="button" onClick={() => handleResetField('site.brand.title')}>
                                            恢复默认
                                        </ResetLink>
                                    )}
                                </OptionRow>

                                <OptionRow>
                                    <OptionLabel>
                                        <span className="name">站点描述</span>
                                        <span className="key">site.brand.description</span>
                                    </OptionLabel>
                                    <OptionInput
                                        type="text"
                                        maxLength={500}
                                        value={String(draft['site.brand.description'])}
                                        onChange={(e) =>
                                            setDraft((prev) => ({ ...prev, 'site.brand.description': e.target.value }))
                                        }
                                        placeholder="MIAOMC 生态统一身份认证与 Minecraft 玩家账号中心"
                                        disabled={saving}
                                    />
                                    {!isDefaultVal('site.brand.description') && (
                                        <ResetLink
                                            type="button"
                                            onClick={() => handleResetField('site.brand.description')}
                                        >
                                            恢复默认
                                        </ResetLink>
                                    )}
                                </OptionRow>

                                <OptionRow>
                                    <OptionLabel>
                                        <span className="name">Logo URL</span>
                                        <span className="key">site.brand.logoUrl</span>
                                    </OptionLabel>
                                    <OptionInput
                                        type="text"
                                        maxLength={2000}
                                        value={String(draft['site.brand.logoUrl'])}
                                        onChange={(e) =>
                                            setDraft((prev) => ({ ...prev, 'site.brand.logoUrl': e.target.value }))
                                        }
                                        placeholder="留空使用默认像素图标（http/https）"
                                        disabled={saving}
                                    />
                                    {!isDefaultVal('site.brand.logoUrl') && (
                                        <ResetLink type="button" onClick={() => handleResetField('site.brand.logoUrl')}>
                                            恢复默认
                                        </ResetLink>
                                    )}
                                </OptionRow>
                            </SectionBlock>

                            <Hairline />

                            {/* Section 2: 首页文案 */}
                            <SectionBlock id="site-opt-landing">
                                <SectionTitle>首页文案</SectionTitle>

                                <OptionRow>
                                    <OptionLabel>
                                        <span className="name">首页副标题</span>
                                        <span className="key">site.landing.heroSubtitle</span>
                                    </OptionLabel>
                                    <OptionInput
                                        type="text"
                                        maxLength={100}
                                        value={String(draft['site.landing.heroSubtitle'])}
                                        onChange={(e) =>
                                            setDraft((prev) => ({
                                                ...prev,
                                                'site.landing.heroSubtitle': e.target.value
                                            }))
                                        }
                                        placeholder="一个账号即可访问"
                                        disabled={saving}
                                    />
                                    {!isDefaultVal('site.landing.heroSubtitle') && (
                                        <ResetLink
                                            type="button"
                                            onClick={() => handleResetField('site.landing.heroSubtitle')}
                                        >
                                            恢复默认
                                        </ResetLink>
                                    )}
                                </OptionRow>

                                <OptionRow>
                                    <OptionLabel>
                                        <span className="name">首页主标题</span>
                                        <span className="key">site.landing.heroTitle</span>
                                    </OptionLabel>
                                    <OptionInput
                                        type="text"
                                        maxLength={100}
                                        value={String(draft['site.landing.heroTitle'])}
                                        onChange={(e) =>
                                            setDraft((prev) => ({ ...prev, 'site.landing.heroTitle': e.target.value }))
                                        }
                                        placeholder="所有 MIAOMC 服务"
                                        disabled={saving}
                                    />
                                    {!isDefaultVal('site.landing.heroTitle') && (
                                        <ResetLink
                                            type="button"
                                            onClick={() => handleResetField('site.landing.heroTitle')}
                                        >
                                            恢复默认
                                        </ResetLink>
                                    )}
                                </OptionRow>

                                <OptionRow>
                                    <OptionLabel>
                                        <span className="name">首页简介</span>
                                        <span className="key">site.landing.heroDescription</span>
                                    </OptionLabel>
                                    <OptionTextarea
                                        rows={3}
                                        maxLength={500}
                                        value={String(draft['site.landing.heroDescription'])}
                                        onChange={(e) =>
                                            setDraft((prev) => ({
                                                ...prev,
                                                'site.landing.heroDescription': e.target.value
                                            }))
                                        }
                                        placeholder="支持换行显示，例如：安全、可信的 MIAOMC 统一鉴权服务。"
                                        disabled={saving}
                                    />
                                    {!isDefaultVal('site.landing.heroDescription') && (
                                        <ResetLink
                                            type="button"
                                            onClick={() => handleResetField('site.landing.heroDescription')}
                                        >
                                            恢复默认
                                        </ResetLink>
                                    )}
                                </OptionRow>
                            </SectionBlock>

                            <Hairline />

                            {/* Section 3: 全站公告 */}
                            <SectionBlock id="site-opt-announcement">
                                <SectionHeaderRow>
                                    <SectionTitleGroup>
                                        <SectionTitle>全站公告</SectionTitle>
                                        <MarkdownHint>
                                            支持 Markdown：**加粗**、*斜体*、`代码`、[链接](https://...)、列表与引用
                                        </MarkdownHint>
                                    </SectionTitleGroup>
                                    {!isDefaultVal('site.brand.announcement') && (
                                        <ResetLink
                                            type="button"
                                            onClick={() => handleResetField('site.brand.announcement')}
                                        >
                                            恢复默认
                                        </ResetLink>
                                    )}
                                </SectionHeaderRow>

                                <AnnouncementTextarea
                                    rows={6}
                                    maxLength={2000}
                                    value={String(draft['site.brand.announcement'])}
                                    onChange={(e) =>
                                        setDraft((prev) => ({ ...prev, 'site.brand.announcement': e.target.value }))
                                    }
                                    placeholder={
                                        '输入全站维护通知或公告内容（留空则隐藏横幅）\n支持多行与基础 Markdown 语法'
                                    }
                                    disabled={saving}
                                />

                                <AnnouncementMetaRow>
                                    <span>实时预览（前台展示效果）</span>
                                    <span>{String(draft['site.brand.announcement']).length} / 2000</span>
                                </AnnouncementMetaRow>

                                <TipsPreview>
                                    <span className="badge">预览</span>
                                    <div className="content">
                                        {announcementPreview ? (
                                            <MarkdownText content={announcementPreview} />
                                        ) : (
                                            <span className="empty">当前未设置全站公告，前台不会显示公告提示条。</span>
                                        )}
                                    </div>
                                </TipsPreview>
                            </SectionBlock>

                            <Hairline />

                            {/* Section 4: 账号与准入 */}
                            <AccessRow id="site-opt-access">
                                <AccessText>
                                    <span className="title">允许网页端直接注册</span>
                                    <span className="desc">关闭后需在游戏内完成 Verifier 验证才可注册绑定</span>
                                </AccessText>

                                <SwitchBtn
                                    type="button"
                                    role="switch"
                                    aria-checked={Boolean(draft['site.account.allowRegistrationDirectly'])}
                                    $checked={Boolean(draft['site.account.allowRegistrationDirectly'])}
                                    disabled={saving}
                                    onClick={() =>
                                        setDraft((prev) => ({
                                            ...prev,
                                            'site.account.allowRegistrationDirectly':
                                                !prev['site.account.allowRegistrationDirectly']
                                        }))
                                    }
                                >
                                    <SwitchThumb $checked={Boolean(draft['site.account.allowRegistrationDirectly'])} />
                                </SwitchBtn>
                            </AccessRow>

                            <Hairline />

                            <CardFooter>
                                <SyncStatus $dirty={changedKeys.length > 0}>
                                    {changedKeys.length > 0 ? `有 ${changedKeys.length} 项待保存更改` : '已同步缓存'}
                                </SyncStatus>
                                {changedKeys.length > 0 && (
                                    <CompactBtn
                                        type="button"
                                        $variant="outline"
                                        disabled={saving}
                                        onClick={() => setDraft(initialDraft)}
                                    >
                                        还原编辑
                                    </CompactBtn>
                                )}
                                <CompactBtn
                                    type="button"
                                    $variant="primary"
                                    disabled={changedKeys.length === 0 || saving}
                                    onClick={handleSave}
                                >
                                    {saving ? '保存中...' : '保存更改'}
                                </CompactBtn>
                            </CardFooter>
                        </>
                    )}
                </OptionsCard>
            </SplitLayout>
        </PageWrap>
    )
}

export default SiteOptionsPage

const PageWrap = styled.div`
    width: 100%;
    max-width: 1176px;
    margin: 0 auto;
    padding: 40px 28px 48px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 22px;

    @media (max-width: 768px) {
        padding: 24px 16px 36px;
    }
`

const PageTitle = styled.h1`
    margin: 0;
    font-size: 28px;
    font-weight: 700;
    color: #242428;
`

const SplitLayout = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 40px;

    @media (max-width: 860px) {
        flex-direction: column;
        gap: 20px;
    }
`

const LeftNav = styled.nav`
    width: 180px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 6px;
    position: sticky;
    top: 96px;

    @media (max-width: 860px) {
        position: static;
        width: 100%;
        flex-direction: row;
        gap: 16px;
        padding-top: 0;
    }
`

const NavLinkBtn = styled.button<{ $active: boolean }>`
    border: none;
    background: none;
    padding: 8px 0;
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    font-size: 14px;
    font-weight: ${(p) => (p.$active ? 700 : 500)};
    color: ${(p) => (p.$active ? '#242428' : '#6c6c75')};
    transition: color 0.15s ease;

    &:hover {
        color: #242428;
    }
`

const NavBar = styled.span<{ $active: boolean }>`
    width: 3px;
    height: 16px;
    border-radius: 2px;
    background: ${(p) => (p.$active ? '#ea6c24' : 'transparent')};
    transition: background-color 0.2s ease;
`

const OptionsCard = styled(SurfaceCard)`
    flex: 1;
    min-width: 0;
    padding: 28px 32px 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;

    @media (max-width: 640px) {
        padding: 20px;
    }
`

const SectionBlock = styled.section`
    display: flex;
    flex-direction: column;
    gap: 16px;
    scroll-margin-top: 100px;
`

const SectionHeaderRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
`

const SectionTitle = styled.h2`
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: #242428;
`

const OptionRow = styled.div`
    display: flex;
    align-items: center;
    gap: 20px;

    @media (max-width: 680px) {
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
    }
`

const OptionLabel = styled.div`
    width: 210px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;

    .name {
        font-size: 13px;
        font-weight: 500;
        color: #242428;
    }

    .key {
        font-size: 11px;
        color: #8a8a93;
        font-family: var(--font-family-monospace);
    }
`

const OptionInput = styled.input`
    flex: 1;
    min-width: 0;
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: #f7f7f9;
    font-size: 13px;
    color: #242428;
    outline: none;
    box-sizing: border-box;
    transition:
        border-color 0.15s ease,
        background-color 0.15s ease;

    &::placeholder {
        color: #8a8a93;
    }

    &:focus {
        border-color: #ea6c24;
        background: #ffffff;
    }

    &:disabled {
        opacity: 0.65;
    }
`

const OptionTextarea = styled.textarea`
    flex: 1;
    min-width: 0;
    min-height: 76px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: #f7f7f9;
    font-family: inherit;
    font-size: 13px;
    line-height: 1.5;
    color: #242428;
    outline: none;
    box-sizing: border-box;
    resize: vertical;
    transition:
        border-color 0.15s ease,
        background-color 0.15s ease;

    &::placeholder {
        color: #8a8a93;
    }

    &:focus {
        border-color: #ea6c24;
        background: #ffffff;
    }

    &:disabled {
        opacity: 0.65;
    }
`

const ResetLink = styled.button`
    border: none;
    background: none;
    padding: 4px 2px;
    font-size: 12px;
    color: #8a8a93;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;

    &:hover {
        color: #ea6c24;
    }
`

const SectionTitleGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
`

const MarkdownHint = styled.span`
    font-size: 12px;
    color: #8a8a93;
`

const AnnouncementTextarea = styled(OptionTextarea)`
    width: 100%;
    min-height: 140px;
    padding: 12px 14px;
    font-family: var(--font-family-monospace);
    font-size: 13px;
    line-height: 1.6;
`

const AnnouncementMetaRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: #8a8a93;
`

const TipsPreview = styled.div`
    background: #f7f7f9;
    border-radius: 8px;
    padding: 12px 14px;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 13px;

    .badge {
        font-size: 11px;
        font-weight: 700;
        color: #ea6c24;
        background: rgba(234, 108, 36, 0.1);
        padding: 2px 6px;
        border-radius: 4px;
        flex-shrink: 0;
        margin-top: 2px;
    }

    .content {
        flex: 1;
        min-width: 0;
        color: #3f3f46;
        line-height: 1.6;
        word-break: break-word;

        .empty {
            font-size: 12px;
            color: #8a8a93;
        }
    }
`

const AccessRow = styled.section`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    scroll-margin-top: 100px;
`

const AccessText = styled.div`
    display: flex;
    flex-direction: column;
    gap: 3px;

    .title {
        font-size: 14px;
        font-weight: 500;
        color: #242428;
    }

    .desc {
        font-size: 12px;
        color: #8a8a93;
    }
`

const SwitchBtn = styled.button<{ $checked: boolean }>`
    width: 44px;
    height: 24px;
    border-radius: 999px;
    border: none;
    padding: 2px;
    background: ${(p) => (p.$checked ? '#ea6c24' : '#d4d4d8')};
    cursor: pointer;
    display: flex;
    align-items: center;
    transition: background-color 0.2s ease;
    flex-shrink: 0;

    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`

const SwitchThumb = styled.span<{ $checked: boolean }>`
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.16);
    transform: translateX(${(p) => (p.$checked ? '20px' : '0px')});
    transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
`

const CardFooter = styled.div`
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
    flex-wrap: wrap;
`

const SyncStatus = styled.span<{ $dirty: boolean }>`
    font-size: 12px;
    color: ${(p) => (p.$dirty ? '#b0590a' : '#8a8a93')};
    margin-right: 4px;
`
