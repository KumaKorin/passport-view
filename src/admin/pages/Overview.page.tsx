import { Pill, SurfaceCard } from '@admin/components/AdminShared'
import {
    formatResolvedProfile,
    formatResolvedUserShort,
    useAuditEntityResolver
} from '@admin/hooks/useAuditEntityResolver'
import { formatFullDateTime, formatNumber, formatRelativeTime } from '@admin/utils/format'
import {
    adminGetOverviewRequest,
    adminListAuditsRequest,
    adminListSecurityAuditsRequest,
    adminListSiteOptionsRequest,
    EXPECTED_API_VERSION,
    getApiVersionMatchStatus,
    systemGetVersionRequest,
    type SystemVersionInfo
} from '@apis/admin.api'
import { keyframes } from '@emotion/react'
import styled from '@emotion/styled'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import type {
    AdminAuditsListResponse,
    AdminOverviewResponse,
    AdminSecurityAuditsListResponse,
    AdminSiteOptionsListResponse
} from '@schema/api/admin/response.schema'

type AdminAuditLogItem = AdminAuditsListResponse['items'][number]
type AdminSecurityAuditLogItem = AdminSecurityAuditsListResponse['items'][number]
type AdminSiteOptionItem = AdminSiteOptionsListResponse[number]
import { SkeletonBox } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { BiLinkExternal } from 'react-icons/bi'
import { BsGithub } from 'react-icons/bs'
import {
    FiAlertTriangle,
    FiCheckCircle,
    FiClock,
    FiPauseCircle,
    FiSlash,
    FiTrash2,
    FiUserCheck,
    FiUserMinus,
    FiUserX
} from 'react-icons/fi'
import { IoMdRefresh } from 'react-icons/io'
import { SiGoogledocs } from 'react-icons/si'
import { useNavigate } from 'react-router'

const PASSPORT_LOGO_URL = 'https://i1.mcobj.com/imgb/u1/20250807_68939c68977b5.png'

const REPO_LINKS = [
    {
        label: '前端仓库',
        href: 'https://github.com/MIAOMC-Server/passport-view',
        icon: BsGithub
    },
    {
        label: '项目仓库',
        href: 'https://github.com/MIAOMC-Server/passport-server',
        icon: BsGithub
    },
    {
        label: '项目文档',
        href: 'https://github.com/MIAOMC-Server/passport-node-sdk',
        icon: SiGoogledocs
    }
] as const

const OverviewPage = () => {
    useDocumentTitle('管理概览')
    const navigate = useNavigate()
    const { showError, showInfo, showWarning } = useToast()

    const [overview, setOverview] = useState<AdminOverviewResponse | null>(null)
    const [recentAudits, setRecentAudits] = useState<AdminAuditLogItem[]>([])
    const [recentSecurity, setRecentSecurity] = useState<AdminSecurityAuditLogItem[]>([])
    const [siteOptions, setSiteOptions] = useState<AdminSiteOptionItem[]>([])
    const [backendVersion, setBackendVersion] = useState<SystemVersionInfo | null>(null)
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)

    const auditEntities = useAuditEntityResolver(recentAudits)

    const loadAll = useCallback(
        async (forceRefresh = false) => {
            if (forceRefresh) {
                setRefreshing(true)
            } else {
                setLoading(true)
            }

            try {
                const [overviewRes, auditsRes, secRes, optionsRes, versionRes] = await Promise.all([
                    adminGetOverviewRequest(forceRefresh),
                    adminListAuditsRequest({ limit: 5, offset: 0 }),
                    adminListSecurityAuditsRequest({ limit: 3, offset: 0 }),
                    adminListSiteOptionsRequest(),
                    systemGetVersionRequest()
                ])

                if (overviewRes.success && overviewRes.data) {
                    setOverview(overviewRes.data)
                    if (forceRefresh) {
                        showInfo('已刷新最新统计数据')
                    }
                } else {
                    showError(overviewRes.message || '获取概览数据失败')
                }

                if (auditsRes.success && auditsRes.data) {
                    setRecentAudits(auditsRes.data.items)
                }
                if (secRes.success && secRes.data) {
                    setRecentSecurity(secRes.data.items)
                }
                if (optionsRes.success && optionsRes.data) {
                    setSiteOptions(optionsRes.data)
                }
                if (versionRes.success && versionRes.data) {
                    setBackendVersion(versionRes.data)
                    if (getApiVersionMatchStatus(versionRes.data.api) === 'mismatch') {
                        showWarning(
                            `API 契约版本不匹配（前端预期 ${EXPECTED_API_VERSION}，后端返回 ${versionRes.data.api}）`,
                            { id: 'api-version-mismatch' }
                        )
                    }
                }
            } finally {
                setLoading(false)
                setRefreshing(false)
            }
        },
        [showError, showInfo, showWarning]
    )

    useEffect(() => {
        loadAll(false)
    }, [loadAll])

    const bindRatio = useMemo(() => {
        if (!overview || overview.profiles.total === 0) return '0.0%'
        const ratio = Math.min(100, (overview.players.total / overview.profiles.total) * 100)
        return `${ratio.toFixed(1)}%`
    }, [overview])

    const userHealthSegments = useMemo(() => {
        if (!overview) return []
        const { active, inactive, suspended, banned } = overview.users.by_status
        const sum = active + inactive + suspended + banned
        if (sum === 0) return []
        return [
            { key: 'active', pct: (active / sum) * 100, color: '#10b981', label: `正常 ${active}` },
            { key: 'inactive', pct: (inactive / sum) * 100, color: '#a1a1aa', label: `不活跃 ${inactive}` },
            { key: 'suspended', pct: (suspended / sum) * 100, color: '#f59e0b', label: `暂挂 ${suspended}` },
            { key: 'banned', pct: (banned / sum) * 100, color: '#ef4444', label: `封禁 ${banned}` }
        ].filter((s) => s.pct > 0)
    }, [overview])

    const appHealthSegments = useMemo(() => {
        if (!overview) return []
        const { active, inactive, suspended } = overview.apps.by_status
        const sum = active + inactive + suspended
        if (sum === 0) return []
        return [
            { key: 'active', pct: (active / sum) * 100, color: '#10b981', label: `正常 ${active}` },
            { key: 'inactive', pct: (inactive / sum) * 100, color: '#a1a1aa', label: `不活跃 ${inactive}` },
            { key: 'suspended', pct: (suspended / sum) * 100, color: '#f59e0b', label: `暂挂 ${suspended}` }
        ].filter((s) => s.pct > 0)
    }, [overview])

    const directRegEnabled = useMemo(() => {
        const item = siteOptions.find((o) => o.key === 'site.account.allowRegistrationDirectly')
        return Boolean(item?.value)
    }, [siteOptions])

    const announcementText = useMemo(() => {
        const item = siteOptions.find((o) => o.key === 'site.brand.announcement')
        return typeof item?.value === 'string' ? item.value.trim() : ''
    }, [siteOptions])

    const apiMatchStatus = useMemo(() => getApiVersionMatchStatus(backendVersion?.api), [backendVersion])

    if (loading) {
        return (
            <PageContainer>
                <SkeletonBox $height="64px" $radius="10px" />
                <TopGrid>
                    <SkeletonBox $height="356px" $radius="12px" />
                    <SkeletonBox $height="356px" $radius="12px" />
                    <SkeletonBox $height="356px" $radius="12px" />
                </TopGrid>
                <BottomGrid>
                    <SkeletonBox $height="420px" $radius="12px" />
                    <SkeletonBox $height="420px" $radius="12px" />
                    <SkeletonBox $height="420px" $radius="12px" />
                </BottomGrid>
            </PageContainer>
        )
    }

    const users = overview?.users
    const profiles = overview?.profiles
    const apps = overview?.apps
    const audits = overview?.audits

    return (
        <PageContainer>
            <HeaderRow>
                <div>
                    <PageTitle>概览</PageTitle>
                    <PageSubtitle>浏览 Passport 统计数据</PageSubtitle>
                </div>
                <RefreshArea>
                    <RefreshButton
                        type="button"
                        onClick={() => loadAll(true)}
                        disabled={refreshing}
                        $spinning={refreshing}
                    >
                        <IoMdRefresh />
                        <span>{refreshing ? '刷新中...' : '获取最新'}</span>
                    </RefreshButton>
                    <CachedTime>更新于 {formatFullDateTime(overview?.cached_at)}</CachedTime>
                </RefreshArea>
            </HeaderRow>

            {/* Row 1: Platform Health + User Stats + Identity Stats */}
            <TopGrid>
                <HealthCard>
                    <CardHeader>
                        <CardTitle>平台运行与健康度</CardTitle>
                        <Pill>V1 实时快照 · Redis 1h 缓存</Pill>
                    </CardHeader>

                    <KpiRow>
                        <KpiTile onClick={() => navigate('/users?tab=profiles')}>
                            <KpiLabel>已绑 MC 玩家</KpiLabel>
                            <KpiValueLine>
                                <KpiValue>{formatNumber(overview?.players.total)}</KpiValue>
                                <KpiUnit>名</KpiUnit>
                            </KpiValueLine>
                            <KpiHint>players.total · {bindRatio} 档案已绑</KpiHint>
                        </KpiTile>

                        <KpiTile onClick={() => navigate('/audits')}>
                            <KpiLabel>近 24h 业务审计</KpiLabel>
                            <KpiValueLine>
                                <KpiValue>{formatNumber(audits?.last24h)}</KpiValue>
                                <KpiUnit>条</KpiUnit>
                            </KpiValueLine>
                            <KpiHint>audits.last24h · 点击查看详情</KpiHint>
                        </KpiTile>

                        <KpiTile onClick={() => navigate('/audits?tab=security')}>
                            <KpiLabel>近 24h 安全告警</KpiLabel>
                            <KpiValueLine>
                                <KpiValue>{formatNumber(audits?.security_last24h)}</KpiValue>
                                <KpiUnit>条</KpiUnit>
                            </KpiValueLine>
                            <KpiHint $danger={(audits?.security_last24h ?? 0) > 0}>
                                security_last24h · {(audits?.security_last24h ?? 0) > 0 ? '建议及时排查' : '运行平稳'}
                            </KpiHint>
                        </KpiTile>
                    </KpiRow>

                    <HealthBars>
                        <HealthBarGroup>
                            <HealthBarLabel>用户账号健康度</HealthBarLabel>
                            <HealthTrack>
                                {userHealthSegments.map((seg) => (
                                    <HealthSegment
                                        key={seg.key}
                                        style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                                        title={seg.label}
                                    />
                                ))}
                            </HealthTrack>
                        </HealthBarGroup>

                        <HealthBarGroup>
                            <HealthBarLabel>开放平台应用健康度</HealthBarLabel>
                            <HealthTrack>
                                {appHealthSegments.map((seg) => (
                                    <HealthSegment
                                        key={seg.key}
                                        style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                                        title={seg.label}
                                    />
                                ))}
                            </HealthTrack>
                        </HealthBarGroup>
                    </HealthBars>

                    <CardFooterBetween>
                        <MutedFoot>按状态比例实时计算</MutedFoot>
                        <CachedFoot>更新于 {formatFullDateTime(overview?.cached_at)}</CachedFoot>
                    </CardFooterBetween>
                </HealthCard>

                <StatCard>
                    <CardHeader>
                        <CardTitle>用户统计</CardTitle>
                        <Pill>共 {formatNumber(users?.total)} 名用户</Pill>
                    </CardHeader>
                    <StatList>
                        <StatItem onClick={() => navigate('/users?status=active')}>
                            <StatLeft>
                                <IconBox $bg="rgba(16, 185, 129, 0.13)" $color="#0a8b60">
                                    <FiUserCheck />
                                </IconBox>
                                <StatText>
                                    <span className="title">正常</span>
                                    <span className="desc">可正常登录与授权的活跃用户</span>
                                </StatText>
                            </StatLeft>
                            <StatCount>
                                <strong>{formatNumber(users?.by_status.active)}</strong>
                                <span>名</span>
                            </StatCount>
                        </StatItem>

                        <StatItem onClick={() => navigate('/users?status=inactive')}>
                            <StatLeft>
                                <IconBox $bg="rgba(113, 113, 122, 0.12)" $color="#6c6c75">
                                    <FiUserMinus />
                                </IconBox>
                                <StatText>
                                    <span className="title">不活跃</span>
                                    <span className="desc">未激活或已停用的账号</span>
                                </StatText>
                            </StatLeft>
                            <StatCount>
                                <strong>{formatNumber(users?.by_status.inactive)}</strong>
                                <span>名</span>
                            </StatCount>
                        </StatItem>

                        <StatItem onClick={() => navigate('/users?status=suspended')}>
                            <StatLeft>
                                <IconBox $bg="rgba(245, 158, 11, 0.14)" $color="#b0590a">
                                    <FiClock />
                                </IconBox>
                                <StatText>
                                    <span className="title">暂挂</span>
                                    <span className="desc">临时限制登录、待核查账号</span>
                                </StatText>
                            </StatLeft>
                            <StatCount>
                                <strong>{formatNumber(users?.by_status.suspended)}</strong>
                                <span>名</span>
                            </StatCount>
                        </StatItem>

                        <StatItem onClick={() => navigate('/users?status=banned')}>
                            <StatLeft>
                                <IconBox $bg="rgba(239, 68, 68, 0.12)" $color="#d12a2a">
                                    <FiSlash />
                                </IconBox>
                                <StatText>
                                    <span className="title">封禁</span>
                                    <span className="desc">已被封禁且禁止登录的账号</span>
                                </StatText>
                            </StatLeft>
                            <StatCount>
                                <strong>{formatNumber(users?.by_status.banned)}</strong>
                                <span>名</span>
                            </StatCount>
                        </StatItem>
                    </StatList>
                    <CardFooterEnd>
                        <FooterLink type="button" onClick={() => navigate('/users')}>
                            前往用户管理界面 →
                        </FooterLink>
                    </CardFooterEnd>
                </StatCard>

                <StatCard>
                    <CardHeader>
                        <CardTitle>身份统计</CardTitle>
                        <Pill>共 {formatNumber(profiles?.total)} 个身份</Pill>
                    </CardHeader>
                    <StatList>
                        <StatItem onClick={() => navigate('/users?tab=profiles&status=active')}>
                            <StatLeft>
                                <IconBox $bg="rgba(16, 185, 129, 0.13)" $color="#0a8b60">
                                    <FiCheckCircle />
                                </IconBox>
                                <StatText>
                                    <span className="title">正常</span>
                                    <span className="desc">可正常授权的游戏身份</span>
                                </StatText>
                            </StatLeft>
                            <StatCount>
                                <strong>{formatNumber(profiles?.by_status.active)}</strong>
                                <span>个</span>
                            </StatCount>
                        </StatItem>

                        <StatItem onClick={() => navigate('/users?tab=profiles&status=inactive')}>
                            <StatLeft>
                                <IconBox $bg="rgba(113, 113, 122, 0.12)" $color="#6c6c75">
                                    <FiPauseCircle />
                                </IconBox>
                                <StatText>
                                    <span className="title">不活跃</span>
                                    <span className="desc">未激活或已停用的身份</span>
                                </StatText>
                            </StatLeft>
                            <StatCount>
                                <strong>{formatNumber(profiles?.by_status.inactive)}</strong>
                                <span>个</span>
                            </StatCount>
                        </StatItem>

                        <StatItem onClick={() => navigate('/users?tab=profiles&status=suspended')}>
                            <StatLeft>
                                <IconBox $bg="rgba(245, 158, 11, 0.14)" $color="#b0590a">
                                    <FiAlertTriangle />
                                </IconBox>
                                <StatText>
                                    <span className="title">暂挂</span>
                                    <span className="desc">临时冻结、待核查身份</span>
                                </StatText>
                            </StatLeft>
                            <StatCount>
                                <strong>{formatNumber(profiles?.by_status.suspended)}</strong>
                                <span>个</span>
                            </StatCount>
                        </StatItem>

                        <StatItem onClick={() => navigate('/users?tab=profiles&status=banned')}>
                            <StatLeft>
                                <IconBox $bg="rgba(239, 68, 68, 0.12)" $color="#d12a2a">
                                    <FiUserX />
                                </IconBox>
                                <StatText>
                                    <span className="title">封禁</span>
                                    <span className="desc">已被封禁且禁止授权的身份</span>
                                </StatText>
                            </StatLeft>
                            <StatCount>
                                <strong>{formatNumber(profiles?.by_status.banned)}</strong>
                                <span>个</span>
                            </StatCount>
                        </StatItem>
                    </StatList>
                    <CardFooterBetween>
                        <MutedFoot>已绑 {formatNumber(overview?.players.total)} 名 MC 玩家</MutedFoot>
                        <FooterLink type="button" onClick={() => navigate('/users?tab=profiles')}>
                            前往身份管理界面 →
                        </FooterLink>
                    </CardFooterBetween>
                </StatCard>
            </TopGrid>

            {/* Row 2: Recent Audits + (App Stats & Security Alerts) + (Version Card & Site Summary) */}
            <BottomGrid>
                <AuditCard>
                    <CardHeader>
                        <CardTitle>近期操作审计</CardTitle>
                        <Pill>近 24h 共 {formatNumber(audits?.last24h)} 条</Pill>
                    </CardHeader>

                    <AuditList>
                        {recentAudits.length === 0 ? (
                            <EmptyMini>暂无近期操作审计记录</EmptyMini>
                        ) : (
                            recentAudits.map((item) => {
                                const opInfo = item.operator_id ? auditEntities.users[item.operator_id] : undefined
                                const userInfo = item.user_id ? auditEntities.users[item.user_id] : undefined
                                const profileInfo = item.profile_id
                                    ? auditEntities.profiles[item.profile_id]
                                    : undefined

                                const actorHeadline = (() => {
                                    if (item.operator_id && item.user_id && item.operator_id !== item.user_id) {
                                        return `${formatResolvedUserShort(opInfo, item.operator_id)} → ${formatResolvedUserShort(userInfo, item.user_id)}`
                                    }
                                    if (item.operator_id) {
                                        return formatResolvedUserShort(opInfo, item.operator_id)
                                    }
                                    if (item.user_id && item.profile_id) {
                                        return `${formatResolvedUserShort(userInfo, item.user_id)} (${formatResolvedProfile(profileInfo, item.profile_id)})`
                                    }
                                    if (item.user_id) {
                                        return formatResolvedUserShort(userInfo, item.user_id)
                                    }
                                    if (item.profile_id) {
                                        return formatResolvedProfile(profileInfo, item.profile_id)
                                    }
                                    return null
                                })()

                                const metaLine = [
                                    item.ip_address ? `IP: ${item.ip_address}` : null,
                                    item.request_id ? `Request ID: ${item.request_id.slice(0, 12)}…` : null
                                ]
                                    .filter(Boolean)
                                    .join(' · ')

                                return (
                                    <AuditRow key={item.id} onClick={() => navigate('/audits')}>
                                        <AuditRowLeft>
                                            <AuditTopLine>
                                                <ActionPill $isAdmin={item.action.startsWith('admin.')}>
                                                    {item.action}
                                                </ActionPill>
                                                {actorHeadline && <AuditActor>{actorHeadline}</AuditActor>}
                                            </AuditTopLine>
                                            {metaLine && <AuditDesc>{metaLine}</AuditDesc>}
                                        </AuditRowLeft>
                                        <AuditTime>{formatRelativeTime(item.timestamp)}</AuditTime>
                                    </AuditRow>
                                )
                            })
                        )}
                    </AuditList>

                    <CardFooterBetween>
                        <MutedFoot>支持按 Action / Request ID / 操作者筛选</MutedFoot>
                        <FooterLink type="button" onClick={() => navigate('/audits')}>
                            前往事件与审计界面 →
                        </FooterLink>
                    </CardFooterBetween>
                </AuditCard>

                <MiddleStack>
                    <AppStatsCard>
                        <CardHeader>
                            <CardTitle>应用统计</CardTitle>
                            <Pill>共 {formatNumber(apps?.total)} 个有效应用</Pill>
                        </CardHeader>
                        <AppStatsGrid>
                            <AppStatTile onClick={() => navigate('/apps?status=active')}>
                                <StatLeft>
                                    <SmallIconBox $bg="rgba(16, 185, 129, 0.13)" $color="#0a8b60">
                                        <FiCheckCircle />
                                    </SmallIconBox>
                                    <StatText>
                                        <span className="title sm">正常</span>
                                        <span className="desc xs">运行中的 OAuth 应用</span>
                                    </StatText>
                                </StatLeft>
                                <StatCount $sm>
                                    <strong>{formatNumber(apps?.by_status.active)}</strong>
                                    <span>个</span>
                                </StatCount>
                            </AppStatTile>

                            <AppStatTile onClick={() => navigate('/apps?status=inactive')}>
                                <StatLeft>
                                    <SmallIconBox $bg="rgba(113, 113, 122, 0.12)" $color="#6c6c75">
                                        <FiPauseCircle />
                                    </SmallIconBox>
                                    <StatText>
                                        <span className="title sm">不活跃</span>
                                        <span className="desc xs">已暂停接入的应用</span>
                                    </StatText>
                                </StatLeft>
                                <StatCount $sm>
                                    <strong>{formatNumber(apps?.by_status.inactive)}</strong>
                                    <span>个</span>
                                </StatCount>
                            </AppStatTile>

                            <AppStatTile onClick={() => navigate('/apps?status=suspended')}>
                                <StatLeft>
                                    <SmallIconBox $bg="rgba(245, 158, 11, 0.14)" $color="#b0590a">
                                        <FiAlertTriangle />
                                    </SmallIconBox>
                                    <StatText>
                                        <span className="title sm">暂挂</span>
                                        <span className="desc xs">待审或违规挂起</span>
                                    </StatText>
                                </StatLeft>
                                <StatCount $sm>
                                    <strong>{formatNumber(apps?.by_status.suspended)}</strong>
                                    <span>个</span>
                                </StatCount>
                            </AppStatTile>

                            <AppStatTile onClick={() => navigate('/apps?status=deleted&include_deleted=true')}>
                                <StatLeft>
                                    <SmallIconBox $bg="rgba(239, 68, 68, 0.12)" $color="#d12a2a">
                                        <FiTrash2 />
                                    </SmallIconBox>
                                    <StatText>
                                        <span className="title sm">已删除</span>
                                        <span className="desc xs">不计入有效总数</span>
                                    </StatText>
                                </StatLeft>
                                <StatCount $sm $muted>
                                    <strong>{formatNumber(apps?.by_status.deleted)}</strong>
                                    <span>个</span>
                                </StatCount>
                            </AppStatTile>
                        </AppStatsGrid>
                        <CardFooterEnd>
                            <FooterLink type="button" onClick={() => navigate('/apps')}>
                                前往开放平台界面 →
                            </FooterLink>
                        </CardFooterEnd>
                    </AppStatsCard>

                    <SecurityCard>
                        <CardHeader>
                            <CardTitle>安全风控动态</CardTitle>
                            <Pill $tone={(audits?.security_last24h ?? 0) > 0 ? 'danger' : 'neutral'}>
                                近 24h 安全 {formatNumber(audits?.security_last24h)} 条
                            </Pill>
                        </CardHeader>

                        <SecurityList>
                            {recentSecurity.length === 0 ? (
                                <EmptyMini>近期无安全告警事件</EmptyMini>
                            ) : (
                                recentSecurity.map((sec) => {
                                    const isHighRisk =
                                        sec.action.includes('blocked') ||
                                        sec.action.includes('NotBelong') ||
                                        sec.action.includes('denied')
                                    const desc =
                                        [sec.ip_address, sec.request_id ? `Req: ${sec.request_id.slice(0, 8)}…` : null]
                                            .filter(Boolean)
                                            .join(' · ') || '-'
                                    return (
                                        <SecurityRow key={sec.id} onClick={() => navigate('/audits?tab=security')}>
                                            <SecRowLeft>
                                                <SecDot $danger={isHighRisk} />
                                                <SecAction>{sec.action}</SecAction>
                                                <SecDesc>{desc}</SecDesc>
                                            </SecRowLeft>
                                            <AuditTime>{formatRelativeTime(sec.timestamp)}</AuditTime>
                                        </SecurityRow>
                                    )
                                })
                            )}
                        </SecurityList>

                        <CardFooterEnd>
                            <FooterLink type="button" onClick={() => navigate('/audits?tab=security')}>
                                排查全部安全审计 →
                            </FooterLink>
                        </CardFooterEnd>
                    </SecurityCard>
                </MiddleStack>

                <RightStack>
                    <BrandCard>
                        <BrandHeader>
                            <img src={PASSPORT_LOGO_URL} alt="MIAOMC Passport" />
                            <div>
                                <div className="name">MIAOMC Passport</div>
                                <div className="ver">Release {__APP_VERSION__}</div>
                            </div>
                        </BrandHeader>

                        <VersionRows>
                            <VersionRow>
                                <span className="label">前端版本</span>
                                <span className="val">
                                    {__APP_VERSION__} <em>#{__COMMIT_HASH__}</em>
                                </span>
                            </VersionRow>
                            <VersionRow>
                                <span className="label">后端版本</span>
                                <span className="val">
                                    {backendVersion ? (
                                        <>
                                            {backendVersion.version}
                                            {backendVersion.build ? <em>#{backendVersion.build}</em> : null}
                                        </>
                                    ) : (
                                        '未知'
                                    )}
                                </span>
                            </VersionRow>
                            <VersionRow>
                                <span className="label">API 契约</span>
                                <VersionValGroup>
                                    <span className="val">{backendVersion?.api || '未知'}</span>
                                    {apiMatchStatus !== 'unknown' && (
                                        <ApiMatchPill
                                            $tone={apiMatchStatus === 'matched' ? 'success' : 'warning'}
                                            title={
                                                apiMatchStatus === 'matched'
                                                    ? `与前端预期契约 ${EXPECTED_API_VERSION} 一致`
                                                    : `前端预期 ${EXPECTED_API_VERSION}，后端返回 ${backendVersion?.api}`
                                            }
                                        >
                                            {apiMatchStatus === 'matched' ? '已匹配' : '不匹配'}
                                        </ApiMatchPill>
                                    )}
                                </VersionValGroup>
                            </VersionRow>
                        </VersionRows>

                        <LinkList>
                            {REPO_LINKS.map(({ label, href, icon: Icon }) => (
                                <RepoLink key={label} href={href} target="_blank" rel="noopener noreferrer">
                                    <span className="left">
                                        <Icon />
                                        <span>{label}</span>
                                    </span>
                                    <BiLinkExternal className="ext" />
                                </RepoLink>
                            ))}
                        </LinkList>
                    </BrandCard>

                    <SiteSummaryCard>
                        <SiteSummaryHead>
                            <span className="title">站务状态摘要</span>
                            <FooterLink type="button" $xs onClick={() => navigate('/site-options')}>
                                前往站务运维 →
                            </FooterLink>
                        </SiteSummaryHead>

                        <SiteSummaryRow>
                            <span className="k">开放直接注册</span>
                            <Pill $tone={directRegEnabled ? 'success' : 'neutral'}>
                                {directRegEnabled ? '已开启 · 允许网页注册' : '已关闭 · 仅游戏内绑定'}
                            </Pill>
                        </SiteSummaryRow>

                        <SiteSummaryRow>
                            <span className="k">全站公告</span>
                            <AnnouncementVal title={announcementText || '未设置公告'}>
                                {announcementText || '未设置公告'}
                            </AnnouncementVal>
                        </SiteSummaryRow>
                    </SiteSummaryCard>
                </RightStack>
            </BottomGrid>
        </PageContainer>
    )
}

export default OverviewPage

const spin = keyframes`
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
`

const PageContainer = styled.div`
    width: 100%;
    max-width: 1680px;
    margin: 0 auto;
    padding: 36px 32px 48px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 24px;

    @media (max-width: 768px) {
        padding: 24px 16px 36px;
    }
`

const HeaderRow = styled.div`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
`

const PageTitle = styled.h1`
    margin: 0;
    font-size: 32px;
    font-weight: 700;
    color: #27272a;
    line-height: 1.2;
`

const PageSubtitle = styled.p`
    margin: 6px 0 0;
    font-size: 15px;
    font-weight: 500;
    color: #3f3f46;
`

const RefreshArea = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
`

const RefreshButton = styled.button<{ $spinning: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 14px;
    border-radius: 8px;
    border: 1px solid #3f3f46;
    background: transparent;
    color: #3f3f46;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;

    svg {
        font-size: 17px;
        animation: ${({ $spinning }) => ($spinning ? spin : 'none')} 0.8s linear infinite;
    }

    &:hover:not(:disabled) {
        background: rgba(63, 63, 70, 0.06);
    }

    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`

const CachedTime = styled.span`
    font-size: 13px;
    font-weight: 500;
    color: #8a8a93;
`

const TopGrid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 2.05fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 20px;

    @media (max-width: 1200px) {
        grid-template-columns: 1fr 1fr;
        & > :first-of-type {
            grid-column: 1 / -1;
        }
    }

    @media (max-width: 720px) {
        grid-template-columns: 1fr;
    }
`

const BottomGrid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1.7fr) minmax(0, 1.35fr) minmax(0, 1fr);
    gap: 20px;
    align-items: stretch;

    @media (max-width: 1280px) {
        grid-template-columns: 1fr 1fr;
        & > :last-of-type {
            grid-column: 1 / -1;
        }
    }

    @media (max-width: 820px) {
        grid-template-columns: 1fr;
    }
`

const HealthCard = styled(SurfaceCard)`
    padding: 22px 22px 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;
`

const StatCard = styled(SurfaceCard)`
    padding: 20px 20px 18px;
    display: flex;
    flex-direction: column;
    gap: 14px;
`

const AuditCard = styled(SurfaceCard)`
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 14px;
`

const MiddleStack = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`

const RightStack = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`

const AppStatsCard = styled(SurfaceCard)`
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
`

const SecurityCard = styled(SurfaceCard)`
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex: 1;
`

const BrandCard = styled(SurfaceCard)`
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    flex: 1;
`

const SiteSummaryCard = styled(SurfaceCard)`
    padding: 16px 18px;
    display: flex;
    flex-direction: column;
    gap: 10px;
`

const CardHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
`

const CardTitle = styled.h2`
    margin: 0;
    font-size: 19px;
    font-weight: 700;
    color: #27272a;
`

const KpiRow = styled.div`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;

    @media (max-width: 640px) {
        grid-template-columns: 1fr;
    }
`

const KpiTile = styled.div`
    background: #f5f5f7;
    border-radius: 8px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background: #ededf1;
    }
`

const KpiLabel = styled.span`
    font-size: 12px;
    font-weight: 500;
    color: #71717a;
`

const KpiValueLine = styled.div`
    display: flex;
    align-items: baseline;
    gap: 4px;
`

const KpiValue = styled.span`
    font-size: 24px;
    font-weight: 700;
    color: #27272a;
`

const KpiUnit = styled.span`
    font-size: 12px;
    color: #8a8a93;
`

const KpiHint = styled.span<{ $danger?: boolean }>`
    font-size: 11px;
    color: ${(p) => (p.$danger ? '#dc2626' : '#8a8a93')};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const HealthBars = styled.div`
    display: flex;
    flex-direction: column;
    gap: 14px;
`

const HealthBarGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
`

const HealthBarLabel = styled.span`
    font-size: 12px;
    font-weight: 500;
    color: #3f3f46;
`

const HealthTrack = styled.div`
    width: 100%;
    height: 8px;
    border-radius: 999px;
    background: #f4f4f5;
    display: flex;
    gap: 2px;
    overflow: hidden;
`

const HealthSegment = styled.div`
    height: 100%;
    transition: width 0.3s ease;
`

const CardFooterBetween = styled.div`
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
`

const CardFooterEnd = styled.div`
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
`

const MutedFoot = styled.span`
    font-size: 11px;
    color: #8a8a93;
`

const CachedFoot = styled.span`
    font-size: 13px;
    font-weight: 500;
    color: #8a8a93;
`

const FooterLink = styled.button<{ $xs?: boolean }>`
    border: none;
    background: none;
    padding: 0;
    font-size: ${(p) => (p.$xs ? '11px' : '12px')};
    font-weight: 500;
    color: #6c6c75;
    cursor: pointer;
    transition: color 0.15s ease;

    &:hover {
        color: #ea6c24;
    }
`

const StatList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`

const StatItem = styled.div`
    background: #f5f5f7;
    border-radius: 8px;
    padding: 10px 14px 10px 12px;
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

const StatLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
`

const IconBox = styled.div<{ $bg: string; $color: string }>`
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: ${(p) => p.$bg};
    color: ${(p) => p.$color};
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 17px;
`

const SmallIconBox = styled(IconBox)`
    width: 32px;
    height: 32px;
    font-size: 15px;
`

const StatText = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    .title {
        font-size: 14px;
        font-weight: 500;
        color: #27272a;
        &.sm {
            font-size: 13px;
        }
    }

    .desc {
        font-size: 11px;
        color: #8a8a93;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        &.xs {
            font-size: 10px;
        }
    }
`

const StatCount = styled.div<{ $sm?: boolean; $muted?: boolean }>`
    display: inline-flex;
    align-items: baseline;
    gap: 3px;
    flex-shrink: 0;

    strong {
        font-size: ${(p) => (p.$sm ? '16px' : '17px')};
        font-weight: 700;
        color: ${(p) => (p.$muted ? '#71717a' : '#27272a')};
    }

    span {
        font-size: 11px;
        color: #8a8a93;
    }
`

const AuditList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
`

const AuditRow = styled.div`
    background: #f5f5f7;
    border-radius: 8px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background: #ededf1;
    }
`

const AuditRowLeft = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    flex: 1;
`

const AuditTopLine = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
`

const ActionPill = styled.span<{ $isAdmin: boolean }>`
    background: ${(p) => (p.$isAdmin ? 'rgba(234, 108, 36, 0.12)' : '#ffffff')};
    color: ${(p) => (p.$isAdmin ? '#c2410c' : '#3f3f46')};
    border: 1px solid ${(p) => (p.$isAdmin ? 'rgba(234, 108, 36, 0.24)' : '#dcdce4')};
    font-size: 11px;
    font-weight: 500;
    padding: 2px 9px;
    border-radius: 999px;
    white-space: nowrap;
    flex-shrink: 0;
`

const AuditActor = styled.span`
    font-size: 13px;
    font-weight: 500;
    color: #27272a;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const AuditDesc = styled.span`
    font-size: 11px;
    color: #6c6c75;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const AuditTime = styled.span`
    font-size: 11px;
    color: #8a8a93;
    white-space: nowrap;
    flex-shrink: 0;
`

const AppStatsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
`

const AppStatTile = styled.div`
    background: #f5f5f7;
    border-radius: 6px;
    padding: 8px 12px 8px 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background: #ededf1;
    }
`

const SecurityList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
`

const SecurityRow = styled.div`
    background: #f5f5f7;
    border-radius: 6px;
    padding: 8px 12px;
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

const SecRowLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1;
`

const SecDot = styled.span<{ $danger: boolean }>`
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${(p) => (p.$danger ? '#ef4444' : '#f59e0b')};
    flex-shrink: 0;
`

const SecAction = styled.span`
    font-size: 11px;
    font-weight: 700;
    color: #27272a;
    white-space: nowrap;
    flex-shrink: 0;
`

const SecDesc = styled.span`
    font-size: 11px;
    color: #8a8a93;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const BrandHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;

    img {
        width: 42px;
        height: 42px;
        border-radius: 6px;
        object-fit: cover;
        flex-shrink: 0;
    }

    .name {
        font-size: 22px;
        font-weight: 800;
        color: #27272a;
        line-height: 1.2;
    }

    .ver {
        font-size: 12px;
        font-weight: 500;
        color: #3f3f46;
        margin-top: 2px;
    }
`

const VersionRows = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`

const VersionRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;

    .label {
        color: #3f3f46;
        font-weight: 500;
    }

    .val {
        color: #3f3f46;
        font-weight: 500;

        em {
            font-style: normal;
            color: #a1a1aa;
            margin-left: 4px;
        }
    }
`

const VersionValGroup = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 6px;
`

const ApiMatchPill = styled(Pill)`
    padding: 1px 7px;
    font-size: 10px;
`

const LinkList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: auto;
`

const RepoLink = styled.a`
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 38px;
    padding: 0 12px;
    border-radius: 4px;
    background: #f4f4f5;
    text-decoration: none;
    color: #3f3f46;
    font-size: 12px;
    font-weight: 500;
    transition: background-color 0.15s ease;

    .left {
        display: inline-flex;
        align-items: center;
        gap: 12px;

        svg {
            font-size: 18px;
            color: #27272a;
        }
    }

    .ext {
        font-size: 14px;
        color: #71717a;
    }

    &:hover {
        background: #eaecef;
    }
`

const SiteSummaryHead = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;

    .title {
        font-size: 14px;
        font-weight: 700;
        color: #27272a;
    }
`

const SiteSummaryRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    .k {
        font-size: 12px;
        font-weight: 500;
        color: #3f3f46;
        flex-shrink: 0;
    }
`

const AnnouncementVal = styled.span`
    font-size: 11px;
    color: #8a8a93;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 240px;
    text-align: right;
`

const EmptyMini = styled.div`
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: #8a8a93;
    padding: 20px 0;
`
