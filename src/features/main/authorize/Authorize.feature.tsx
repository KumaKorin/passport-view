import styled from '@emotion/styled'
import AuthorizeCardWidget from '@widgets/authorize/AuthorizeCard.widget'

const AuthorizeFeature = () => {
    return (
        <Wrapper>
            <AuthorizeCardWidget />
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
