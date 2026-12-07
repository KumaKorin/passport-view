import { ROLE_LABEL } from '@admin/utils/format'
import { useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { useScrollThreshold } from '@hooks/useScrollThreshold'
import { normalizeRole } from '@maps/profile.text.map'
import ElevateModal from '@widgets/dash/common/ElevateModal.widget'
import { useEffect, useRef, useState } from 'react'
import { BsFileEarmarkTextFill } from 'react-icons/bs'
import { FaGear } from 'react-icons/fa6'
import { HiUsers } from 'react-icons/hi'
import { HiArrowTopRightOnSquare, HiShieldCheck } from 'react-icons/hi2'
import { PiPlugsFill } from 'react-icons/pi'
import { RiDashboardHorizontalFill } from 'react-icons/ri'
import { NavLink, useNavigate } from 'react-router'

const MAIN_DASHBOARD_URL = import.meta.env.VITE_MAIN_DASHBOARD_URL || '/dashboard'

const NAV_ITEMS = [
    { to: '/overview', label: '概览', icon: RiDashboardHorizontalFill },
    { to: '/users', label: '用户与身份', icon: HiUsers },
    { to: '/apps', label: '开放平台', icon: PiPlugsFill },
    { to: '/audits', label: '事件与审计', icon: BsFileEarmarkTextFill },
    { to: '/site-options', label: '站务运维', icon: FaGear }
] as const

const AdminHeader = () => {
    const [menuOpen, setMenuOpen] = useState(false)
    const [elevateOpen, setElevateOpen] = useState(false)
    const { activeAvatar, activeDisplayName, user, isPrimary, logout } = useUserSession()
    const isScrolled = useScrollThreshold(10)
    const menuRef = useRef<HTMLDivElement>(null)
    const navigate = useNavigate()

    const globalRole = normalizeRole(user?.global_role)
    const roleText = ROLE_LABEL[globalRole]

    useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false)
            }
        }
        document.addEventListener('mousedown', handleOutside)
        return () => document.removeEventListener('mousedown', handleOutside)
    }, [])

    const handleLogout = async () => {
        setMenuOpen(false)
        await logout()
    }

    return (
        <HeaderBar className={isScrolled ? 'scrolled' : ''}>
            <HeaderInner>
                <BrandArea onClick={() => navigate('/overview')}>
                    <BrandTitle>Passport 控制台</BrandTitle>
                    <AdminBadge>
                        <span>Admin</span>
                    </AdminBadge>
                </BrandArea>

                <NavList>
                    {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                        <NavItem key={to} to={to}>
                            <Icon />
                            <span data-text={label}>{label}</span>
                        </NavItem>
                    ))}
                </NavList>

                <UserArea ref={menuRef}>
                    <UserTrigger type="button" onClick={() => setMenuOpen((prev) => !prev)}>
                        <UserAvatar src={activeAvatar} alt={activeDisplayName} />
                        <UserName>{activeDisplayName}</UserName>
                        <RoleTag>{roleText}</RoleTag>
                    </UserTrigger>

                    <Dropdown className={menuOpen ? 'show' : ''}>
                        <DropdownHead>
                            <img src={activeAvatar} alt={activeDisplayName} />
                            <div>
                                <div className="name">{activeDisplayName}</div>
                                <div className="sub">@{user?.username || 'admin'}</div>
                            </div>
                        </DropdownHead>
                        <DropdownDivider />
                        {!isPrimary && (
                            <>
                                <DropdownItem
                                    className="elevate"
                                    onClick={() => {
                                        setMenuOpen(false)
                                        setElevateOpen(true)
                                    }}
                                >
                                    <HiShieldCheck />
                                    验证密码解锁
                                </DropdownItem>
                                <DropdownDivider />
                            </>
                        )}
                        <DropdownItem
                            onClick={() => {
                                setMenuOpen(false)
                                window.location.href = MAIN_DASHBOARD_URL
                            }}
                        >
                            <HiArrowTopRightOnSquare />
                            返回用户控制台
                        </DropdownItem>
                        <DropdownDivider />
                        <DropdownItem className="danger" onClick={handleLogout}>
                            退出登录
                        </DropdownItem>
                    </Dropdown>
                </UserArea>
            </HeaderInner>

            <ElevateModal open={elevateOpen} onClose={() => setElevateOpen(false)} />
        </HeaderBar>
    )
}

export default AdminHeader

const HeaderBar = styled.header`
    user-select: none;
    height: 74px;
    width: 100%;
    background-color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    position: sticky;
    top: 0;
    z-index: 900;
    transition:
        background-color 0.25s ease,
        box-shadow 0.25s ease;

    &.scrolled {
        background-color: rgba(255, 255, 255, 0.82);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
    }
`

const HeaderInner = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    max-width: 1920px;
    padding: 0 28px;
    box-sizing: border-box;
    gap: 20px;
`

const BrandArea = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    flex-shrink: 0;
`

const BrandTitle = styled.span`
    font-size: 22px;
    font-weight: 700;
    color: #27272a;
    letter-spacing: -0.01em;
    white-space: nowrap;
`

const AdminBadge = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 23px;
    padding: 0 9px;
    border-radius: 4px;
    background: rgba(236, 129, 62, 0.18);

    span {
        font-size: 14px;
        font-weight: 600;
        background: linear-gradient(90deg, #ec813e, #c2410c);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
    }
`

const NavList = styled.nav`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 36px;
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }

    @media (max-width: 1080px) {
        gap: 20px;
    }
`

const NavItem = styled(NavLink)`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    font-size: 16px;
    font-weight: 400;
    color: #3f3f46;
    white-space: nowrap;
    padding: 6px 2px;
    transition: color 0.2s ease;

    svg {
        width: 19px;
        height: 19px;
        flex-shrink: 0;
    }

    span {
        position: relative;

        &::after {
            content: attr(data-text);
            position: absolute;
            inset: 0;
            background: linear-gradient(90deg, #ec813e, #c2410c);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            opacity: 0;
            transition: opacity 0.2s ease;
            white-space: nowrap;
        }
    }

    &:hover {
        color: #ea6c24;
    }

    &.active {
        color: #ea6c24;
        font-weight: 600;

        span::after {
            opacity: 1;
        }
    }
`

const UserArea = styled.div`
    position: relative;
    flex-shrink: 0;
`

const UserTrigger = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    border: none;
    background: transparent;
    padding: 4px 6px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.15s ease;

    &:hover {
        background-color: #f4f4f5;
    }
`

const UserAvatar = styled.img`
    width: 28px;
    height: 28px;
    border-radius: 4px;
    object-fit: cover;
`

const UserName = styled.span`
    font-size: 16px;
    font-weight: 700;
    color: #3f3f46;
    max-width: 140px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const RoleTag = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 20px;
    padding: 0 10px;
    border-radius: 8px;
    background: #f4f4f5;
    border: 1px solid #a1a1aa;
    font-size: 12px;
    font-weight: 400;
    color: #27272a;
    white-space: nowrap;
`

const Dropdown = styled.div`
    position: absolute;
    top: calc(100% + 12px);
    right: 0;
    width: 216px;
    background: #ffffff;
    border: 1px solid #e4e4e7;
    border-radius: 12px;
    padding: 6px;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    opacity: 0;
    transform: translateY(-6px);
    pointer-events: none;
    transition:
        opacity 0.15s ease,
        transform 0.15s ease;

    &.show {
        opacity: 1;
        transform: translateY(0);
        pointer-events: auto;
    }
`

const DropdownHead = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px 10px;

    img {
        width: 34px;
        height: 34px;
        border-radius: 6px;
        object-fit: cover;
        flex-shrink: 0;
    }

    .name {
        font-size: 14px;
        font-weight: 700;
        color: #27272a;
        max-width: 140px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .sub {
        font-size: 12px;
        color: #8a8a93;
    }
`

const DropdownDivider = styled.div`
    height: 1px;
    background: #ededf0;
    margin: 4px 0;
`

const DropdownItem = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 14px;
    color: #3f3f46;
    cursor: pointer;
    transition: background-color 0.15s ease;

    svg {
        width: 16px;
        height: 16px;
        opacity: 0.7;
    }

    &:hover {
        background: #f4f4f5;
        color: #ea6c24;
    }

    &.elevate {
        background: var(--color-primary-light);
        color: var(--color-primary-700);
        font-weight: 500;
    }

    &.danger {
        color: #d12a2a;
        &:hover {
            background: rgba(239, 68, 68, 0.08);
            color: #d12a2a;
        }
    }
`
