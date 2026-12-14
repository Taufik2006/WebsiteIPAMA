import { useLocation } from 'react-router-dom'
import PageMetadata from './seo/PageMetadata.jsx'

function PageContent({ page, fallback, paragraphClassName }) {
  const { pathname } = useLocation()
  const hasContent = Boolean(page?.content?.length)

  return (
    <>
      {page && (
        <PageMetadata
          metadata={{
            title: `${page.title} | IPAMA`,
            description:
              page.description || 'Halaman informasi dari Ikatan Pecinta Alam Gema.',
            type: 'website',
            robots: 'index,follow',
          }}
          pathname={pathname}
        />
      )}
      {hasContent
        ? page.content.map((block, index) => (
            <p className={paragraphClassName} key={`page-paragraph-${index}`}>
              {block.text}
            </p>
          ))
        : fallback}
    </>
  )
}

export default PageContent
