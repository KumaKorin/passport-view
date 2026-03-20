import styled from '@emotion/styled'
import DashCard from '@widgets/dash/overview/DashCard.dash.widget'

const ProfileFeature = () => {
    return (
        <Wrapper>
            <Container>
                <MainProfileCard title="我的身份">
                    TODO: 展示用户的身份信息，包括用户名、头像、绑定的账户等。
                </MainProfileCard>
            </Container>
        </Wrapper>
    )
}

export default ProfileFeature

const MainProfileCard = styled(DashCard)`
    grid-column: 1 / -1;
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    flex: 1;
    width: 100%;
    height: 100%;
`

const Container = styled.div`
    flex: 1;
    height: 100%;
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
