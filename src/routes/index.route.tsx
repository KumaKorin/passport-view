import { UserDashRoutes } from '@routes/Dashboard.route'
import { MainPageRoutes } from '@routes/Main.route'
import { createBrowserRouter } from 'react-router'

export const appRoute = createBrowserRouter([...MainPageRoutes, ...UserDashRoutes])
