import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'

const AdminLayout = lazy(() => import('./layouts/AdminLayout.jsx'))
const AdminDashboardPage = lazy(
  () => import('./pages/admin/AdminDashboardPage.jsx'),
)
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage.jsx'))
const AdminArticlesPage = lazy(
  () => import('./pages/admin/AdminArticlesPage.jsx'),
)
const AdminArticleFormPage = lazy(
  () => import('./pages/admin/AdminArticleFormPage.jsx'),
)
const AdminPagesPage = lazy(
  () => import('./pages/admin/AdminPagesPage.jsx'),
)
const AdminPageFormPage = lazy(
  () => import('./pages/admin/AdminPageFormPage.jsx'),
)
const AdminOrganizationPage = lazy(
  () => import('./pages/admin/AdminOrganizationPage.jsx'),
)
const RequireAdmin = lazy(() => import('./components/admin/RequireAdmin.jsx'))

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
const CmsPage = lazy(() => import('./pages/CmsPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

function App() {
  return (
    <Routes>
      <Route
        path="/admin"
        element={
          <Suspense fallback={null}>
            <AdminLayout />
          </Suspense>
        }
      >
        <Route
          index
          element={
            <Suspense fallback={null}>
              <RequireAdmin>
                <AdminDashboardPage />
              </RequireAdmin>
            </Suspense>
          }
        />
        <Route
          path="login"
          element={
            <Suspense fallback={null}>
              <AdminLoginPage />
            </Suspense>
          }
        />
        <Route
          path="articles"
          element={
            <Suspense fallback={null}>
              <RequireAdmin>
                <AdminArticlesPage />
              </RequireAdmin>
            </Suspense>
          }
        />
        <Route
          path="articles/new"
          element={
            <Suspense fallback={null}>
              <RequireAdmin>
                <AdminArticleFormPage />
              </RequireAdmin>
            </Suspense>
          }
        />
        <Route
          path="articles/:articleId/edit"
          element={
            <Suspense fallback={null}>
              <RequireAdmin>
                <AdminArticleFormPage />
              </RequireAdmin>
            </Suspense>
          }
        />
        <Route
          path="pages"
          element={
            <Suspense fallback={null}>
              <RequireAdmin>
                <AdminPagesPage />
              </RequireAdmin>
            </Suspense>
          }
        />
        <Route
          path="pages/new"
          element={
            <Suspense fallback={null}>
              <RequireAdmin>
                <AdminPageFormPage />
              </RequireAdmin>
            </Suspense>
          }
        />
        <Route
          path="pages/:pageId/edit"
          element={
            <Suspense fallback={null}>
              <RequireAdmin>
                <AdminPageFormPage />
              </RequireAdmin>
            </Suspense>
          }
        />
        <Route
          path="organization"
          element={
            <Suspense fallback={null}>
              <RequireAdmin>
                <AdminOrganizationPage />
              </RequireAdmin>
            </Suspense>
          }
        />
      </Route>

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
        <Route path="halaman/:slug" element={<CmsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
