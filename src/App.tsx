import { ToastProvider } from '@ui/Toast.ui'
import { RouterProvider } from 'react-router'
import { appRoute } from './routes/index.route'

const App = () => {
    return (
        <ToastProvider>
            <RouterProvider router={appRoute} />
        </ToastProvider>
    )
}

export default App
