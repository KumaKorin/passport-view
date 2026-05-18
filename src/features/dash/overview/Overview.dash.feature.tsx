import styled from '@emotion/styled'
import { type ProfileRole, profileTextMap } from '@maps/profile.text.map'
import DashCard from '@widgets/dash/overview/DashCard.dash.widget'
import { type Easing, motion } from 'framer-motion'
import { FaQuestionCircle } from 'react-icons/fa'
import { HiShieldCheck } from 'react-icons/hi2'
import { MdPeopleAlt } from 'react-icons/md'

interface ProfileType {
    name: string
    uuid: string
    status: 'normal' | 'suspended' | 'banned'
    role: ProfileRole
    is_primary: boolean
    avatar_url: string
    created_at: number
}

export interface OverviewFeatureProps {
    announcement?: string
    profile: {
        healthStatus: 'normal' | 'warning' | 'critical'
        profiles: Array<ProfileType>
    }
    account: {
        passportUID: string
        email: string
        createdAt: Date | string
        twoStepVerificationEnabled: boolean
    }
    session: {
        isPrimary: boolean
        lastLogin: Date | string
        globalRole: ProfileRole
    }
}

const classNameColorMap = {
    normal: 'green',
    warning: 'red',
    critical: 'red',
    suspended: 'red',
    banned: 'red'
}

const healthStatusTextMap = {
    normal: '正常',
    warning: '警告',
    critical: '异常'
}

const smoothEase: Easing = [0.22, 1, 0.36, 1]

const OverviewFeature = ({ props }: { props: OverviewFeatureProps }) => {
    const primaryProfile = props.profile.profiles.find((profile) => profile.is_primary)
    const fallbackAvatar = 'https://i1.mcobj.com/imgb/u1/20260410_69d8d4594c442.png'
    const primaryAvatar = primaryProfile?.avatar_url?.trim() ? primaryProfile.avatar_url : fallbackAvatar

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 20, scale: 0.98 },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 0.4, ease: smoothEase }
        }
    }

    return (
        <Wrapper>
            <Container initial="hidden" animate="visible" variants={containerVariants}>
                {props.announcement && (
                    <motion.div variants={itemVariants} style={{ gridColumn: '1 / -1' }}>
                        <AnnounceCard title="站内公告">
                            <p>{props.announcement}</p>
                        </AnnounceCard>
                    </motion.div>
                )}
                <motion.div variants={itemVariants} style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent>
                            <HiShieldCheck />
                            <div className="description">
                                <h4>身份健康</h4>
                                <p className={classNameColorMap[props.profile.healthStatus]}>
                                    {healthStatusTextMap[props.profile.healthStatus]}
                                </p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </motion.div>
                <motion.div variants={itemVariants} style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent>
                            <MdPeopleAlt />
                            <div className="description">
                                <h4>拥有身份</h4>
                                <p>{props.profile.profiles.length} 个</p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </motion.div>
                <motion.div variants={itemVariants} style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent>
                            <FaQuestionCircle />
                            <div className="description">
                                <h4>待添加统计</h4>
                                <p></p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </motion.div>
                <motion.div variants={itemVariants} style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent>
                            <FaQuestionCircle />
                            <div className="description">
                                <h4>待添加统计</h4>
                                <p></p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </motion.div>
                <motion.div variants={itemVariants} style={{ gridColumn: 'span 2', display: 'flex' }}>
                    <ProfilePreviewCard title="我的身份">
                        <ProfileList>
                            <table>
                                <thead>
                                    <tr>
                                        <th>身份</th>
                                        <th>UUID</th>
                                        <th>状态</th>
                                        <th>角色</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {props.profile.profiles.map((profile) => (
                                        <tr key={profile.uuid}>
                                            <td>{profile.name}</td>
                                            <td>{profile.uuid}</td>
                                            <td className={classNameColorMap[profile.status]}>
                                                {profileTextMap.status[profile.status]}
                                            </td>
                                            <td>{profileTextMap.role[profile.role]}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </ProfileList>
                    </ProfilePreviewCard>
                </motion.div>
                <motion.div variants={itemVariants} style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <RecentActivityCard title="最近活动">
                        <div>
                            <p>功能未完成</p>
                        </div>
                    </RecentActivityCard>
                </motion.div>
                <motion.div variants={itemVariants} style={{ gridColumn: 'span 1', alignSelf: 'start' }}>
                    <AccountInfoCard title="账户信息">
                        <PrimaryProfileCard>
                            <div className="profile">
                                <img src={primaryAvatar} alt="Profile Image" />
                                {primaryProfile?.name || '未设置主要身份'}
                            </div>
                            <Label className="primary">主要身份</Label>
                        </PrimaryProfileCard>
                        <Splitter />
                        <AccountInfoContent>
                            <AccountInfoItems>
                                <h4>Passport UID</h4>
                                <p>{props.account.passportUID}</p>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>绑定邮箱</h4>
                                <p>{props.account.email}</p>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>注册日期</h4>
                                <p>{props.account.createdAt.toLocaleString()}</p>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>全局角色</h4>
                                <p>{profileTextMap.role[props.session.globalRole]}</p>
                            </AccountInfoItems>
                            <Splitter />
                        </AccountInfoContent>
                        <TowStepInfo>
                            <p>二部验证</p>
                            <Label>功能未完成</Label>
                        </TowStepInfo>
                    </AccountInfoCard>
                </motion.div>
                <motion.div variants={itemVariants} style={{ gridColumn: '1 / -1' }}>
                    <ComingSoon>—— 更多功能敬请期待 ——</ComingSoon>
                </motion.div>
            </Container>
        </Wrapper>
    )
}

export default OverviewFeature

const TowStepInfo = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;

    p {
        margin: 0;
        font-size: var(--font-size-regular);
        color: var(--color-font-regular);
    }
`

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

const PrimaryProfileCard = styled.div`
    margin: 8px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 12px;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    font-weight: var(--font-weight-regular);
    transition: all 0.2s ease;

    .profile {
        display: flex;
        align-items: center;

        font-size: var(--font-size-small);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-regular);
        transition: all 0.2s ease;

        img {
            width: 28px;
            height: 28px;
            border-radius: 16%;
            margin-right: 8px;
        }
    }

    background-color: var(--color-card-secondary-bg);
    padding: 16px 12px;
    border-radius: 8px;
`

const Splitter = styled.hr`
    width: 100%;
    border: none;
    border-top: 1px solid var(--color-divider);
    margin: 8px 0;
`

const AccountInfoItems = styled.div`
    display: flex;
    flex-direction: column;

    h4 {
        margin: 0;
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-secondary);
    }

    p {
        margin: 6px 0 16px 0;
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-black);
    }
`

const AccountInfoCard = styled(DashCard)`
    grid-column: span 1;
    align-self: start;
    width: 100%;
`

const AccountInfoContent = styled.div`
    padding: 16px 0px;
`

const ComingSoon = styled.div`
    grid-column: 1 / -1;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    color: var(--color-font-secondary);
`

const RecentActivityCard = styled(DashCard)`
    grid-column: span 1;
    min-height: 400px;

    div {
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        p {
            color: var(--color-font-secondary);
        }
    }
`

const ProfileList = styled.div`
    margin-top: 18px;
    background-color: var(--color-card-secondary-bg);
    padding: 16px;
    border-radius: 8px;
    height: 100%;

    table {
        width: 100%;
        border-collapse: collapse;

        thead tr {
            border-bottom: 1px solid var(--color-divider);
        }

        th {
            font-size: var(--font-size-regular);
            color: var(--color-font-secondary);
            font-weight: var(--font-weight-bold);
            padding: 8px 12px;
            text-align: left;
        }

        td {
            padding: 10px 12px;
            font-size: var(--font-size-regular);
            color: var(--color-font-regular);
        }

        tbody tr {
            border-radius: 6px;
            transition: background-color 0.15s;
            color: var(--color-font-regular);
        }
    }
`

const ProfilePreviewCard = styled(DashCard)`
    grid-column: span 2;
    min-height: 400px;

    display: flex;
`

const StateCardContent = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;

    svg {
        color: var(--color-font-regular);
        font-size: 52px;
        min-width: 0;
    }

    .description {
        margin-left: 16px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-width: 0;

        h4,
        p {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        h4 {
            margin: 0;
            font-size: var(--font-size-regular);
            font-weight: var(--font-weight-regular);
            color: var(--color-font-secondary);
        }

        p {
            margin: 0;
            color: var(--color-font-regular);
            font-size: var(--font-size-xmedium);
            font-weight: var(--font-weight-bold);

            &.red {
                color: var(--color-danger);
            }

            &.green {
                color: var(--color-success);
            }
        }
    }
`

const StatCard = styled(DashCard)`
    grid-column: span 1;

    min-width: 0;
    overflow: hidden;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    align-items: center;
`

const AnnounceCard = styled(DashCard)`
    width: 100%;
    grid-column: 1 / -1 !important;

    p {
        margin: 16px 0 0 0;
        font-size: var(--font-size-regular);
        color: var(--color-font-secondary);
    }
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    width: 100%;
`

const Container = styled(motion.div)`
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 32px;

    margin: 32px;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 560px) {
        grid-template-columns: 1fr;
    }
`
