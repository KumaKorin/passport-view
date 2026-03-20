import { UserDashRoutes } from '@routes/Dash.route'
import { MainPageRoutes } from '@routes/Main.route'
import { createBrowserRouter } from 'react-router'

export const appRoute = createBrowserRouter([...MainPageRoutes, ...UserDashRoutes])
