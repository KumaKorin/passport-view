import { adminRouter } from '@admin/routes/admin.route'
import { SiteConfigProvider } from '@context/SiteConfig.context'
import { ToastProvider } from '@ui/Toast.ui'
import { RouterProvider } from 'react-router'

const AdminApp = () => {
    return (
        <SiteConfigProvider>
            <ToastProvider>
                <RouterProvider router={adminRouter} />
            </ToastProvider>
        </SiteConfigProvider>
    )
}

export default AdminApp
