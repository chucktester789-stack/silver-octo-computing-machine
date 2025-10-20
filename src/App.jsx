import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Stats from './pages/Stats'
import Todos from './pages/Todos'
import { TodosProvider } from './state/TodosContext'

export default function App() {
  return (
    <TodosProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/todos" element={<Todos />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="*" element={<Landing />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TodosProvider>
  )
}
