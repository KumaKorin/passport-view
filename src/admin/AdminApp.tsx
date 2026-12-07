import { adminRouter } from '@admin/routes/admin.route'
import { ToastProvider } from '@ui/Toast.ui'
import { RouterProvider } from 'react-router'

const AdminApp = () => {
    return (
        <ToastProvider>
            <RouterProvider router={adminRouter} />
        </ToastProvider>
    )
}

export default AdminApp
