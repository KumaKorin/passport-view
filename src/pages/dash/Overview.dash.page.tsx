import OverviewFeature, { type OverviewFeatureProps } from '@features/dash/overview/Overview.dash.feature'

const mockedData = {
    announcement: '维护通知：今晚 23:00-24:00 进行例行检查。',
    profile: {
        healthStatus: 'normal',
        profiles: [
            {
                uuid: 'e8a7f7b2-0c3d-4f2a-b9c1-1f2a6c9a9d01',
                name: '主账号',
                status: 'normal',
                avatar: 'https://avatars.githubusercontent.com/u/1?v=4',
                isPrimary: true,
                role: ['super_admin'],
                createdAt: '2023-05-12 10:21'
            },
            {
                uuid: 'b2d4c9f5-3a7c-4d8a-8f0c-7e4a3b2c1d02',
                name: '工作区账号',
                status: 'suspended',
                avatar: 'https://avatars.githubusercontent.com/u/2?v=4',
                isPrimary: false,
                role: ['admin'],
                createdAt: '2024-02-01 08:45'
            },
            {
                uuid: 'c3f5a8b9-1d2e-4f6a-9b0c-8d7e6f5a4b03',
                name: '测试账号',
                status: 'banned',
                avatar: 'https://avatars.githubusercontent.com/u/3?v=4',
                isPrimary: false,
                role: ['member'],
                createdAt: '2024-11-18 19:03'
            }
        ]
    },
    account: {
        passportUID: 'PP-00112233',
        email: 'user@example.com',
        createdAt: '2024-08-15',
        twoStepVerificationEnabled: true
    },
    session: {
        isPrimary: true,
        lastLogin: '2026-03-25T20:12:00+08:00',
        globalRole: 'Member'
    }
} satisfies OverviewFeatureProps

const OverviewPage = () => {
    return <OverviewFeature props={mockedData} />
}

export default OverviewPage
