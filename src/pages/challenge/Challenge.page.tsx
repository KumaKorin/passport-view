import styled from '@emotion/styled'
import ChallengeFeatures from '@features/challenge/Challenge.feature'

const ChallengePage = () => {
    return (
        <MainLayoutWrapper>
            <OutletWrapper>
                <ChallengeFeatures />
            </OutletWrapper>
        </MainLayoutWrapper>
    )
}

const MainLayoutWrapper = styled.main`
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
`

const OutletWrapper = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
`

export default ChallengePage
