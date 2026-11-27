import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import AdminPage from './pages/AdminPage'
import ChatPage from './pages/ChatPage'
import DocumentView from './pages/DocumentView'
import DocumentsPage from './pages/DocumentsPage'
import MyLeavesPage from './pages/MyLeavesPage'
import NotFound from './pages/NotFound'
import { AppStateProvider } from './state/AppState'

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<ChatPage />} />
            <Route path="dokumanlar" element={<DocumentsPage />} />
            <Route path="dokumanlar/:policyId" element={<DocumentView />} />
            <Route path="izinlerim" element={<MyLeavesPage />} />
            <Route path="yonetim" element={<AdminPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppStateProvider>
  )
}
