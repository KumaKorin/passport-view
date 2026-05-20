import { UserDashRoutes } from '@routes/dash.route'
import { MainPageRoutes } from '@routes/main.route'
import { createBrowserRouter } from 'react-router'

export const appRoute = createBrowserRouter([...MainPageRoutes, ...UserDashRoutes])
