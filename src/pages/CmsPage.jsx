import { Link, useParams } from 'react-router-dom'
import PageContent from '../components/PageContent.jsx'
import PagePlaceholder from '../components/PagePlaceholder.jsx'
import usePublishedPage from '../hooks/usePublishedPage.js'

function CmsPage() {
  const { slug } = useParams()
  const { page: cmsPage, loading: cmsPageLoading, error: cmsPageError } =
    usePublishedPage(slug)

  if (cmsPageLoading) {
    return <PagePlaceholder title="Memuat halaman…" description="" />
  }

  if (cmsPageError || !cmsPage || cmsPage.slug !== slug) {
    return (
      <PagePlaceholder
        title="Halaman tidak ditemukan"
        description="Halaman ini tidak tersedia atau belum diterbitkan."
      >
        <Link className="ui-button ui-button--glass-surface ui-button--compact" to="/">
          Kembali ke beranda
        </Link>
      </PagePlaceholder>
    )
  }

  return (
    <PagePlaceholder title={cmsPage.title} description={cmsPage.description}>
      <PageContent page={cmsPage} fallback={null} />
    </PagePlaceholder>
  )
}

export default CmsPage
