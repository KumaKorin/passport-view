import styled from '@emotion/styled'
import MainLayout from '@layouts/MainLayout'
import { LinkButton } from '@ui/Button'

const Notfound = () => {
    return (
        <MainLayout>
            <Wrapper>
                <PageTitle>404 Not Found</PageTitle>
                <PageDescription>抱歉，您访问的页面不存在。</PageDescription>
                <PageBtnGroup>
                    <LinkButton variant="secondary" to="/">
                        返回首页
                    </LinkButton>
                </PageBtnGroup>
            </Wrapper>
        </MainLayout>
    )
}

export default Notfound

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    flex: 1;
    align-items: center;
    justify-content: center;
`

const PageTitle = styled.h1`
    font-size: var(--font-size-2xlarge);
    font-weight: var(--font-weight-heavy);
    color: var(--color-font-secondary);
`

const PageDescription = styled.p`
    margin-top: 8px;
    font-size: var(--font-size-large);
    color: var(--color-font-secondary);
`

const PageBtnGroup = styled.div`
    margin-top: 24px;
    display: flex;
    gap: 16px;
`
