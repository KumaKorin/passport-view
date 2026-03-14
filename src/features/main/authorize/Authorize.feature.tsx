import styled from '@emotion/styled'
import AuthorizeCardWidget, { type AuthorizeCardWidgetProps } from '@widgets/authorize/AuthorizeCard.widget'
import { FaUser } from 'react-icons/fa6'
import { IoMail } from 'react-icons/io5'

const AuthorizeFeature = () => {
    const mockData: AuthorizeCardWidgetProps = {
        app: {
            name: '示例应用',
            url: 'https://example.com',
            description: '这是一个示例应用，用于演示授权流程。',
            icon: 'https://i1.mcobj.com/imgb/u1/20250807_68939c68977b5.png',
            verified: true
        },
        permissions: [
            {
                name: '访问您的基本信息',
                description: '允许应用访问您的用户名、头像等基本信息。',
                required: true,
                icon: <IoMail />,
                readonly: true
            },
            {
                name: '获取身份基础信息',
                description: '允许应用获取您的身份基础信息，如邮箱地址。',
                required: false,
                icon: <FaUser />,
                readonly: false
            }
        ],
        profiles: [
            {
                uuid: '123e4567-e89b-12d3-a456-426614174000',
                name: 'KumaKorin',
                avatar: 'https://i1.mcobj.com/imgb/u1/20260313_69b3c8c476b38.png',
                role: '全局管理员',
                primary: true
            },
            {
                uuid: '123e4567-e89b-12d3-a456-426614174001',
                name: 'KumaAli',
                avatar: 'https://i1.mcobj.com/imgb/u1/20260313_69b3cd95683b0.png',
                role: '玩家',
                primary: false
            }
        ]
    }
    return (
        <Wrapper>
            <AuthorizeCardWidget {...mockData} />
        </Wrapper>
    )
}

export default AuthorizeFeature

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 72px;
    width: min(100%, 618px);
    margin: 72px auto;
    justify-content: center;
    align-items: center;
`
