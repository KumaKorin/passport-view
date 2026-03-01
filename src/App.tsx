import { appRouter } from '@routes/main.route'
import { RouterProvider } from 'react-router'

const App = () => {
    return <RouterProvider router={appRouter} />
}

export default App
