import { createBrowserRouter } from 'react-router'
import { UserDashRoutes } from './dash.route'
import { MainPageRoutes } from './main.route'

export const appRoute = createBrowserRouter([...MainPageRoutes, ...UserDashRoutes])
