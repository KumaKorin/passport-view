import styled from '@emotion/styled'
import { FaUser } from 'react-icons/fa6'
import { RiDashboardHorizontalFill } from 'react-icons/ri'
import { TiSpanner } from 'react-icons/ti'
import { NavLink } from 'react-router'

const DashHeader = () => {
    return (
        <HeaderWrapper>
            <HeaderContainer>
                <DashLeft>
                    <HeaderLogo>
                        <img src="https://i1.mcobj.com/imgb/u1/20250807_68939c68977b5.png" alt="Passport Logo" />
                        <span className="logo">Passport 控制台</span>
                    </HeaderLogo>
                    <DashItemWrapper>
                        <DashItem to="./overview">
                            <RiDashboardHorizontalFill />
                            <span data-text="概览">概览</span>
                        </DashItem>
                        <DashItem to="./profile">
                            <FaUser />
                            <span data-text="身份管理">身份管理</span>
                        </DashItem>
                    </DashItemWrapper>
                </DashLeft>

                {/* TODO: 添加用户相关操作 */}
                <DashRight>
                    <ItemWrapper>
                        <DashRightItem>
                            <TiSpanner /> 管理员面板
                        </DashRightItem>
                        <DashRightItem>
                            <img src="https://i1.mcobj.com/imgb/u1/20260313_69b3c8c476b38.png" /> KumaKorin{' '}
                            <Label>超级管理员</Label>
                        </DashRightItem>
                    </ItemWrapper>
                </DashRight>
            </HeaderContainer>
        </HeaderWrapper>
    )
}

export default DashHeader

const Label = styled.span`
    display: flex;
    font-size: var(--font-size-small);
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 4px 12px;
    border-radius: 10px;

    &.primary {
        color: var(--color-font-emphasis);
    }
`

const DashRightItem = styled.div`
    display: flex;
    align-items: center;

    gap: 12px;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    font-weight: var(--font-weight-regular);
    transition: all 0.2s ease;

    img {
        width: 32px;
        height: 32px;
        border-radius: 16%;
    }

    svg {
        width: 24px;
        height: 24px;
    }
`

const DashItem = styled(NavLink)`
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--font-size-regular);
    text-decoration: none;
    color: var(--color-font-secondary);
    font-weight: var(--font-weight-regular);

    transition: all 0.5s ease;

    svg {
        width: 20px;
        height: 20px;
        margin-right: 6px;
    }

    span {
        position: relative;

        &::after {
            content: attr(data-text);
            position: absolute;
            left: 0;
            top: 0;
            background: var(--color-gradient-primary);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            opacity: 0;
            transition: opacity 0.3s ease;
            white-space: nowrap;
        }
    }

    &.active {
        color: var(--color-primary-500);

        span::after {
            opacity: 1;
        }
    }
`

const DashItemWrapper = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 28px;
`

const HeaderWrapper = styled.div`
    user-select: none;
    height: 64px;
    width: 100%;
    background-color: var(--color-header-bg);
    display: flex;
    align-items: center;
    box-shadow: 0 4px 8px var(--color-shadow);
    justify-content: center;
`
const HeaderContainer = styled.div`
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 1600px;
    margin: 0 18px;
`

const HeaderLogo = styled.div`
    display: flex;
    align-items: center;
    color: var(--color-font-secondary);
    margin-right: 28px;

    .logo {
        font-size: var(--font-size-xmedium);
        color: var(--color-font-black);
        font-weight: var(--font-weight-bold);
        margin-right: 6px;
    }

    img {
        width: 38px;
        height: 38px;
        margin-right: 6px;
    }
`

const ItemWrapper = styled.div`
    display: flex;
    gap: 48px;

    a {
        text-decoration: none;
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-regular);
        transition: all 0.2s;
        :hover {
            cursor: pointer;
            color: var(--color-font-emphasis);
        }
    }
`

const DashRight = styled.div`
    font-size: var(--font-size-regular);

    margin-left: auto;
`

const DashLeft = styled.div`
    display: flex;
    flex-direction: row;
`
