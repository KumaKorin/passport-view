import LandingPage from '@pages/Landing'
import Notfound from '@pages/Notfound'
import { createBrowserRouter } from 'react-router'

export const appRouter = createBrowserRouter([
    { path: '/', Component: LandingPage },
    { path: '*', Component: Notfound }
])
