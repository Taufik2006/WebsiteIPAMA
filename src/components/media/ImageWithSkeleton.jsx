import { useLayoutEffect, useRef, useState } from 'react'
import Skeleton from '../ui/Skeleton.jsx'
import '../../styles/imageLoading.css'

function ImageWithSkeleton({
  src,
  alt,
  className = '',
  frameClassName = '',
  frameStyle,
  imageStyle,
  mode = 'fill',
  loading = 'lazy',
  fetchPriority = 'auto',
  decoding = 'async',
  objectFit = 'cover',
  fallbackText = 'Foto tidak tersedia',
}) {
  const imageRef = useRef(null)
  const [imageStatus, setImageStatus] = useState({
    src: null,
    status: 'loading',
  })
  const status =
    imageStatus.src === src ? imageStatus.status : 'loading'

  useLayoutEffect(() => {
    const image = imageRef.current

    if (!image?.complete) return

    setImageStatus({
      src,
      status: image.naturalWidth > 0 ? 'loaded' : 'error',
    })
  }, [src])

  function setStatus(nextStatus) {
    setImageStatus({ src, status: nextStatus })
  }

  return (
    <span
      className={`image-loading-frame image-loading-frame--${mode} ${frameClassName}`.trim()}
      data-image-status={status}
      style={frameStyle}
    >
      {status === 'loading' && (
        <Skeleton className="image-loading-frame__skeleton" />
      )}
      {status === 'error' && (
        <span
          aria-label={`${fallbackText}${alt ? `: ${alt}` : ''}`}
          className="image-loading-frame__fallback"
          role="img"
        >
          <svg
            aria-hidden="true"
            fill="none"
            viewBox="0 0 48 40"
          >
            <path
              d="m3 34 12-15 8 9 7-8 15 14H3Z"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="2"
            />
            <circle cx="34" cy="10" r="3" fill="currentColor" />
          </svg>
          <span>{fallbackText}</span>
        </span>
      )}
      <img
        alt={status === 'error' ? '' : alt}
        aria-hidden={status === 'error' ? true : undefined}
        className={`image-loading-frame__image ${className}`.trim()}
        decoding={decoding}
        fetchPriority={fetchPriority}
        loading={loading}
        onError={() => setStatus('error')}
        onLoad={() => setStatus('loaded')}
        ref={imageRef}
        src={src}
        style={{
          ...imageStyle,
          inset: 0,
          objectFit,
          opacity: status === 'loaded' ? 1 : 0,
          position: 'absolute',
          width: '100%',
          height: '100%',
          zIndex: 0,
        }}
      />
    </span>
  )
}

export default ImageWithSkeleton
