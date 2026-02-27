import { appRouter } from '@routes/MainRoute'
import { RouterProvider } from 'react-router'

const App = () => {
    return <RouterProvider router={appRouter} />
}

export default App
