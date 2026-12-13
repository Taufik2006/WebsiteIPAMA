import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'

const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const HistoryPage = lazy(() => import('./pages/HistoryPage.jsx'))
const OrganizationPage = lazy(() => import('./pages/OrganizationPage.jsx'))
const MountainForestPage = lazy(
  () => import('./pages/divisions/MountainForestPage.jsx'),
)
const RockClimbingPage = lazy(
  () => import('./pages/divisions/RockClimbingPage.jsx'),
)
const RaftingPage = lazy(() => import('./pages/divisions/RaftingPage.jsx'))
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'))
const GalleryAlbumPage = lazy(
  () => import('./pages/GalleryAlbumPage.jsx'),
)
const ArticlesPage = lazy(() => import('./pages/ArticlesPage.jsx'))
const ArticleDetailPage = lazy(
  () => import('./pages/ArticleDetailPage.jsx'),
)
const RegistrationPage = lazy(() => import('./pages/RegistrationPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="tentang" element={<AboutPage />} />
        <Route path="sejarah" element={<HistoryPage />} />
        <Route path="struktur-organisasi" element={<OrganizationPage />} />
        <Route
          path="divisi/gunung-hutan"
          element={<MountainForestPage />}
        />
        <Route
          path="divisi/rock-climbing"
          element={<RockClimbingPage />}
        />
        <Route path="divisi/arung-jeram" element={<RaftingPage />} />
        <Route path="galeri" element={<GalleryPage />} />
        <Route path="galeri/:albumSlug" element={<GalleryAlbumPage />} />
        <Route path="artikel" element={<ArticlesPage />} />
        <Route path="artikel/:slug" element={<ArticleDetailPage />} />
        <Route path="pendaftaran" element={<RegistrationPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
