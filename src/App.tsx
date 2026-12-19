import { SiteConfigProvider } from '@context/SiteConfig.context'
import { ToastProvider } from '@ui/Toast.ui'
import { RouterProvider } from 'react-router'

import { appRoute } from './routes/index.route'

const App = () => {
    return (
        <SiteConfigProvider>
            <ToastProvider>
                <RouterProvider router={appRoute} />
            </ToastProvider>
        </SiteConfigProvider>
    )
}

export default App
