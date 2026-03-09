import styled from '@emotion/styled'
import { SuccessIcon } from '@ui/BigIcons.ui'

const AuthorizeCardWidget = () => {
    return (
        <Container>
            <AppInfo>
                <AppBasicInfo>
                    <div className="app-icon">
                        <img src="https://i1.mcobj.com/imgb/u1/20250807_68939c68977b5.png" alt="" />
                        <span className="verified-icon">
                            <SuccessIcon bg="green" size={16} />
                        </span>
                    </div>
                    <div className="app-info">
                        <h2>App Name</h2>
                        <p>https://example.com</p>
                    </div>
                </AppBasicInfo>
                <AppDescription>
                    <h2>应用描述</h2>
                    <p>Lorem ipsum dolor sit amet consectetur adipiscing elit.</p>
                </AppDescription>
            </AppInfo>
            <Splitter />
        </Container>
    )
}

export default AuthorizeCardWidget

const Container = styled.div`
    width: min(100%, 512px);
    padding: 32px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
`

const Splitter = styled.hr`
    width: 100%;
    border: none;
    border-top: 2px solid var(--color-divider);
    margin: 24px 0;
`

const AppInfo = styled.div`
    display: flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;
    gap: 24px;
`

const AppBasicInfo = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 18px;

    .app-icon {
        position: relative;
        display: flex;
        width: 48px;
        height: 48px;
        border: 2px solid var(--color-appicon-border);
        background-color: var(--color-appicon-bg);
        border-radius: 12px;
        align-items: center;
        justify-content: center;

        img {
            height: 38px;
            width: auto;
        }

        .verified-icon {
            position: absolute;
            right: -8px;
            bottom: -8px;
        }
    }

    .app-info {
        display: flex;
        flex-direction: column;
        justify-content: center;

        h2 {
            margin: 0;
            font-size: var(--font-size-medium);
            color: var(--color-font-regular);
            font-weight: var(--font-weight-bold);
        }
        p {
            margin: 0;
            font-size: var(--font-size-small);
            color: var(--color-font-secondary);
        }
    }
`

const AppDescription = styled.div`
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    width: 200px;

    h2 {
        margin: 0;
        font-size: var(--font-size-medium);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-bold);
    }

    p {
        margin: 0;
        max-width: 512px;
        font-size: var(--font-size-xsmall);
        color: var(--color-font-secondary);
        line-height: 1.5;

        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
`
