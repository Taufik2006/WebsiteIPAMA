import { useCallback, useEffect, useRef, useState } from 'react'
import '../styles/interactiveCarabiner.css'

const MODEL_PATH = '/models/carabiner/'
const FRUSTUM_HEIGHT = 3

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function disposeObject(root) {
  const disposedMaterials = new Set()
  const disposedTextures = new Set()

  root.traverse((object) => {
    object.geometry?.dispose()

    const materials = Array.isArray(object.material)
      ? object.material
      : object.material
        ? [object.material]
        : []

    for (const material of materials) {
      if (disposedMaterials.has(material)) continue
      disposedMaterials.add(material)

      for (const value of Object.values(material)) {
        if (value?.isTexture && !disposedTextures.has(value)) {
          disposedTextures.add(value)
          value.dispose()
        }
      }

      material.dispose()
    }
  })
}

function InteractiveCarabiner() {
  const canvasRef = useRef(null)
  const handleRef = useRef(null)
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )
  const [announcement, setAnnouncement] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)

  const toggleTheme = useCallback(() => {
    const nextTheme =
      document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    const themeColor = nextTheme === 'dark' ? '#0d1023' : '#19196f'

    document.documentElement.dataset.theme = nextTheme
    setTheme(nextTheme)

    const themeColorMeta = document.querySelector('meta[name="theme-color"]')
    themeColorMeta?.setAttribute('content', themeColor)

    try {
      window.localStorage.setItem('ipama-theme', nextTheme)
      setAnnouncement(`Mode ${nextTheme === 'dark' ? 'gelap' : 'terang'} aktif.`)
    } catch (error) {
      console.error('Preferensi tema IPAMA gagal disimpan.', error)
      setAnnouncement(
        `Mode ${nextTheme === 'dark' ? 'gelap' : 'terang'} aktif, tetapi preferensi tidak tersimpan.`,
      )
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const handle = handleRef.current

    if (!canvas || !handle) return undefined

    let disposed = false
    let THREE
    let renderer
    let scene
    let camera
    let carabinerPivot
    let rope
    let ropeMaterial
    let modelRoot
    let modelSourceSize
    let modelSourceCenter
    let modelSourceMaxY = 0
    let environmentMap
    let roomEnvironment
    let resizeObserver
    let modelAbortController
    let animationFrame = 0
    let lastFrameTime = 0
    let restX = 0
    let restY = 0
    let ropeAnchorY = 1.5
    let modelWidth = 0.7
    let modelHeight = 1.05
    let pullThresholdPixels = 72
    let dragging = false
    let activePointerId = null
    let pointerOffsetX = 0
    let pointerOffsetY = 0
    let pullStartWorldX = 0
    let pullStartWorldY = 0
    let lastPointerX = 0
    let lastPointerY = 0
    let lastPointerTime = 0
    let velocityX = 0
    let velocityY = 0
    let angleVelocity = 0
    let spinVelocity = 0
    let previousPointerVelocityX = 0
    let previousPointerVelocityY = 0
    let targetAngle = 0
    let themeToggledThisDrag = false
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )

    function updateRope(time = 0) {
      if (!rope || !carabinerPivot) return

      const endX = carabinerPivot.position.x
      const endY = carabinerPivot.position.y
      const horizontalPull = endX - restX
      const pullDistance = Math.hypot(horizontalPull, endY - restY)
      const sag = clamp(
        0.025 + pullDistance * 0.025 + Math.hypot(velocityX, velocityY) * 0.006,
        0.025,
        0.34,
      )
      const bend = clamp(horizontalPull * 0.14 + velocityX * 0.025, -0.48, 0.48)
      const points = Array.from({ length: 9 }, (_, index) => {
        const progress = index / 8
        const curve = Math.sin(Math.PI * progress)

        return new THREE.Vector3(
          restX + horizontalPull * progress + bend * curve,
          ropeAnchorY + (endY - ropeAnchorY) * progress -
            sag * curve + Math.sin(time * 0.0014 + progress * Math.PI) * 0.004,
          0.06,
        )
      })
      const curve = new THREE.CatmullRomCurve3(points)
      const nextGeometry = new THREE.TubeGeometry(
        curve,
        24,
        0.014,
        6,
        false,
      )

      rope.geometry.dispose()
      rope.geometry = nextGeometry
    }

    function updateHandlePosition() {
      if (!carabinerPivot || !camera) return

      const bounds = canvas.getBoundingClientRect()
      const center = carabinerPivot.localToWorld(
        new THREE.Vector3(0, -modelHeight / 2, 0),
      )
      center.project(camera)

      const x = ((center.x + 1) / 2) * bounds.width
      const y = ((1 - center.y) / 2) * bounds.height
      const viewWidth = camera.right - camera.left
      const viewHeight = camera.top - camera.bottom
      const width = (modelWidth / viewWidth) * bounds.width + 18
      const height = (modelHeight / viewHeight) * bounds.height + 18

      handle.style.left = `${x}px`
      handle.style.top = `${y}px`
      handle.style.width = `${width}px`
      handle.style.height = `${height}px`
    }

    function renderFrame(time = 0) {
      if (!renderer || !scene || !camera) return

      if (carabinerPivot) {
        carabinerPivot.updateMatrixWorld(true)
        updateRope(time)
        updateHandlePosition()
      }

      renderer.render(scene, camera)
    }

    function updateRestPosition() {
      if (!camera) return

      const bounds = canvas.getBoundingClientRect()
      const unitsPerPixel = FRUSTUM_HEIGHT / Math.max(bounds.height, 1)
      const isDesktop = bounds.width > 1280
      const desiredRightMargin = isDesktop
        ? clamp(bounds.width * 0.12 + 20, 58, 220)
        : clamp(bounds.width * 0.12, 58, 190)
      const maximumRightMargin =
        bounds.width / 2 - modelWidth / (2 * unitsPerPixel) - 8
      const rightMargin = Math.max(
        8,
        Math.min(desiredRightMargin, maximumRightMargin),
      )
      const centerY = Math.min(190, bounds.height * 0.28)
      const headerPanel = document
        .querySelector('.site-header__panel')
        ?.getBoundingClientRect()
      const anchorScreenY = headerPanel
        ? Math.max(0, headerPanel.bottom - 2)
        : 0

      restX = camera.right - rightMargin * unitsPerPixel
      restY =
        camera.top - centerY * unitsPerPixel + modelHeight / 2
      ropeAnchorY = camera.top - anchorScreenY * unitsPerPixel
    }

    function fitModelToViewport() {
      if (!modelRoot || !modelSourceSize || !modelSourceCenter) return

      const targetHeightPixels =
        canvas.clientWidth <= 600
          ? 70
          : canvas.clientWidth <= 1100
            ? 82
            : 92
      const targetHeight =
        (targetHeightPixels * FRUSTUM_HEIGHT) /
        Math.max(canvas.clientHeight, 1)
      const scale = targetHeight / modelSourceSize.y

      modelRoot.scale.setScalar(scale)
      modelRoot.position.set(
        -modelSourceCenter.x * scale,
        -modelSourceMaxY * scale,
        -modelSourceCenter.z * scale,
      )
      modelWidth = modelSourceSize.x * scale
      modelHeight = modelSourceSize.y * scale
    }

    function scheduleAnimation() {
      if (
        disposed ||
        animationFrame ||
        motionPreference.matches ||
        document.hidden
      ) {
        return
      }

      animationFrame = window.requestAnimationFrame(animate)
    }

    function animate(time) {
      animationFrame = 0
      if (disposed || document.hidden) return

      const delta = lastFrameTime
        ? Math.min((time - lastFrameTime) / 1000, 0.05)
        : 0
      lastFrameTime = time

      if (carabinerPivot && !dragging) {
        const elapsed = time / 1000
        const targetX = restX + Math.sin(elapsed * 0.92) * 0.018
        const targetY = restY + Math.sin(elapsed * 1.37) * 0.006
        const restAngle = Math.sin(elapsed * 0.78) * 0.025
        const pullDistance = Math.hypot(
          carabinerPivot.position.x - restX,
          carabinerPivot.position.y - restY,
        )
        const springStrength = 20 + Math.min(pullDistance * 4, 18)

        velocityX +=
          ((targetX - carabinerPivot.position.x) * springStrength -
            velocityX * 2.3) *
          delta
        velocityY +=
          ((targetY - carabinerPivot.position.y) * springStrength -
            velocityY * 2.3) *
          delta
        carabinerPivot.position.x += velocityX * delta
        carabinerPivot.position.y += velocityY * delta

        angleVelocity += (restAngle - carabinerPivot.rotation.z) * 20 * delta
        angleVelocity *= Math.exp(-2.3 * delta)
        carabinerPivot.rotation.z += angleVelocity * delta
      } else if (carabinerPivot) {
        const blend = 1 - Math.exp(-14 * delta)
        carabinerPivot.rotation.z +=
          (targetAngle - carabinerPivot.rotation.z) * blend
      }

      renderFrame(time)
      scheduleAnimation()
    }

    function resizeRenderer() {
      if (!renderer || !camera) return

      const bounds = canvas.getBoundingClientRect()
      const width = Math.max(1, bounds.width)
      const height = Math.max(1, bounds.height)
      const aspect = width / height

      pullThresholdPixels = clamp(Math.min(width, height) * 0.1, 56, 84)
      renderer.setSize(width, height, false)
      camera.left = (-FRUSTUM_HEIGHT * aspect) / 2
      camera.right = (FRUSTUM_HEIGHT * aspect) / 2
      camera.top = FRUSTUM_HEIGHT / 2
      camera.bottom = -FRUSTUM_HEIGHT / 2
      camera.updateProjectionMatrix()
      fitModelToViewport()
      updateRestPosition()

      if (carabinerPivot && !dragging) {
        carabinerPivot.position.set(restX, restY, 0)
      }

      renderFrame()
    }

    function pointerToWorld(event) {
      const bounds = canvas.getBoundingClientRect()
      const point = new THREE.Vector2(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      )
      const raycaster = new THREE.Raycaster()
      const plane = new THREE.Plane(
        new THREE.Vector3(0, 0, 1),
        0,
      )

      raycaster.setFromCamera(point, camera)
      return raycaster.ray.intersectPlane(
        plane,
        new THREE.Vector3(),
      )
    }

    function dragStart(event) {
      if (
        !carabinerPivot ||
        event.button !== 0 ||
        event.isPrimary === false
      ) {
        return
      }

      const point = pointerToWorld(event)
      if (!point) return

      event.preventDefault()
      handle.dataset.pointerInteraction = 'true'
      handle.setPointerCapture(event.pointerId)
      dragging = true
      activePointerId = event.pointerId
      spinVelocity = 0
      previousPointerVelocityX = 0
      previousPointerVelocityY = 0
      pointerOffsetX = carabinerPivot.position.x - point.x
      pointerOffsetY = carabinerPivot.position.y - point.y
      pullStartWorldX = carabinerPivot.position.x
      pullStartWorldY = carabinerPivot.position.y
      lastPointerX = carabinerPivot.position.x
      lastPointerY = carabinerPivot.position.y
      lastPointerTime = performance.now()
      themeToggledThisDrag = false
    }

    function dragMove(event) {
      if (
        !dragging ||
        event.pointerId !== activePointerId ||
        !carabinerPivot
      ) {
        return
      }

      const point = pointerToWorld(event)
      if (!point) return

      event.preventDefault()
      const unitsPerPixel =
        FRUSTUM_HEIGHT / Math.max(canvas.clientHeight, 1)
      const margin = unitsPerPixel * 8
      const nextX = clamp(
        point.x + pointerOffsetX,
        camera.left + modelWidth / 2 + margin,
        camera.right - modelWidth / 2 - margin,
      )
      const nextY = clamp(
        point.y + pointerOffsetY,
        camera.bottom + modelHeight + margin,
        camera.top - margin,
      )
      const now = performance.now()
      const delta = Math.max((now - lastPointerTime) / 1000, 1 / 120)

      velocityX = clamp((nextX - lastPointerX) / delta, -3, 3)
      velocityY = clamp((nextY - lastPointerY) / delta, -3, 3)
      const jerkX = velocityX - previousPointerVelocityX
      const jerkY = velocityY - previousPointerVelocityY
      const turningMoment =
        (nextX - restX) * velocityY - (nextY - restY) * velocityX
      const turnDirection =
        Math.sign(turningMoment) || Math.sign(velocityX) || Math.sign(velocityY)
      spinVelocity = clamp(
        spinVelocity + turnDirection * Math.hypot(jerkX, jerkY) * 0.16,
        -10,
        10,
      )
      carabinerPivot.position.set(nextX, nextY, 0)
      targetAngle = clamp(
        (nextX - restX) * 0.2 -
          (nextY - restY) * 0.16 +
          velocityX * 0.08 -
          velocityY * 0.04,
        -1.2,
        1.2,
      )
      lastPointerX = nextX
      lastPointerY = nextY
      lastPointerTime = now
      previousPointerVelocityX = velocityX
      previousPointerVelocityY = velocityY

      if (motionPreference.matches) {
        carabinerPivot.rotation.z = targetAngle
        renderFrame()
      }
    }

    function dragEnd(event) {
      if (!dragging || event.pointerId !== activePointerId) return

      dragging = false
      activePointerId = null
      clearPointerInteraction()
      const pullDistance = Math.hypot(
        carabinerPivot.position.x - pullStartWorldX,
        carabinerPivot.position.y - pullStartWorldY,
      )
      const unitsPerPixel =
        FRUSTUM_HEIGHT / Math.max(canvas.clientHeight, 1)
      if (
        event.type === 'pointerup' &&
        !themeToggledThisDrag &&
        pullDistance >= pullThresholdPixels * unitsPerPixel
      ) {
        themeToggledThisDrag = true
        toggleTheme()
      }

      const spinDirection =
        Math.sign(velocityX) || Math.sign(velocityY) || 1
      angleVelocity = clamp(
        spinVelocity +
          spinDirection * Math.hypot(velocityX, velocityY) * 0.65 +
          pullDistance * 0.6,
        -12,
        12,
      )

      if (motionPreference.matches && carabinerPivot) {
        carabinerPivot.position.set(restX, restY, 0)
        carabinerPivot.rotation.z = 0
        velocityX = 0
        velocityY = 0
        angleVelocity = 0
        spinVelocity = 0
        renderFrame()
      } else {
        scheduleAnimation()
      }
    }

    function moveWithKeyboard(event) {
      delete handle.dataset.pointerInteraction
      if (!carabinerPivot) return

      const step = event.shiftKey ? 0.18 : 0.09
      const directions = {
        ArrowDown: [0, -step],
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, step],
      }
      const direction = directions[event.key]
      if (!direction) return

      event.preventDefault()
      const unitsPerPixel =
        FRUSTUM_HEIGHT / Math.max(canvas.clientHeight, 1)
      const margin = unitsPerPixel * 8
      carabinerPivot.position.x = clamp(
        carabinerPivot.position.x + direction[0],
        camera.left + modelWidth / 2 + margin,
        camera.right - modelWidth / 2 - margin,
      )
      carabinerPivot.position.y = clamp(
        carabinerPivot.position.y + direction[1],
        camera.bottom + modelHeight + margin,
        camera.top - margin,
      )
      velocityX = direction[0] * 8
      velocityY = direction[1] * 8
      targetAngle = clamp((carabinerPivot.position.x - restX) * 0.3, -1.2, 1.2)

      if (motionPreference.matches) {
        carabinerPivot.rotation.z = targetAngle
        renderFrame()
      } else {
        scheduleAnimation()
      }
    }

    function clearPointerInteraction() {
      delete handle.dataset.pointerInteraction
    }

    function handleVisibilityChange() {
      if (document.hidden && animationFrame) {
        window.cancelAnimationFrame(animationFrame)
        animationFrame = 0
        return
      }

      scheduleAnimation()
    }

    function handleMotionPreferenceChange() {
      if (motionPreference.matches) {
        if (animationFrame) window.cancelAnimationFrame(animationFrame)
        animationFrame = 0

        if (!dragging && carabinerPivot) {
          carabinerPivot.position.set(restX, restY, 0)
          carabinerPivot.rotation.z = 0
          velocityX = 0
          velocityY = 0
          angleVelocity = 0
          spinVelocity = 0
        }

        renderFrame()
      } else {
        scheduleAnimation()
      }
    }

    handle.addEventListener('pointerdown', dragStart)
    handle.addEventListener('pointermove', dragMove)
    handle.addEventListener('pointerup', dragEnd)
    handle.addEventListener('pointercancel', dragEnd)
    handle.addEventListener('lostpointercapture', dragEnd)
    handle.addEventListener('keydown', moveWithKeyboard)
    handle.addEventListener('blur', clearPointerInteraction)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    motionPreference.addEventListener('change', handleMotionPreferenceChange)

    async function initializeScene() {
      try {
        const [threeModule, objLoaderModule, roomModule] = await Promise.all([
          import('three'),
          import('three/addons/loaders/OBJLoader.js'),
          import('three/addons/environments/RoomEnvironment.js'),
        ])

        if (disposed) return
        THREE = threeModule
        const { OBJLoader } = objLoaderModule
        const { RoomEnvironment } = roomModule
        scene = new THREE.Scene()
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
        camera.position.set(0, 0, 5)
        camera.lookAt(0, 0, 0)

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          canvas,
          powerPreference: 'low-power',
        })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
        renderer.setClearColor(0x000000, 0)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1

        const ambientLight = new THREE.HemisphereLight(0xeaf0ff, 0x263a35, 0.8)
        const keyLight = new THREE.DirectionalLight(0xfff0d7, 2.2)
        const fillLight = new THREE.DirectionalLight(0x9db9e8, 0.8)
        const rimLight = new THREE.DirectionalLight(0xdbe7f3, 1.1)
        keyLight.position.set(-2.5, 3, 4)
        fillLight.position.set(3, 0.5, 2)
        rimLight.position.set(0.5, 2.5, -2)
        scene.add(ambientLight, keyLight, fillLight, rimLight)

        roomEnvironment = new RoomEnvironment()
        const environmentGenerator = new THREE.PMREMGenerator(renderer)
        environmentMap = environmentGenerator.fromScene(
          roomEnvironment,
          0.04,
        ).texture
        scene.environment = environmentMap
        scene.environmentIntensity = 0.7
        roomEnvironment.dispose()
        environmentGenerator.dispose()
        roomEnvironment = null

        ropeMaterial = new THREE.MeshStandardMaterial({
          color: 0x8c7049,
          metalness: 0.08,
          roughness: 0.74,
        })
        rope = new THREE.Mesh(new THREE.BufferGeometry(), ropeMaterial)
        scene.add(rope)

        carabinerPivot = new THREE.Group()
        carabinerPivot.position.set(restX, restY, 0)
        scene.add(carabinerPivot)

        resizeRenderer()
        if ('ResizeObserver' in window) {
          resizeObserver = new ResizeObserver(resizeRenderer)
          resizeObserver.observe(canvas)
          const headerPanel = document.querySelector('.site-header__panel')
          if (headerPanel) resizeObserver.observe(headerPanel)
        } else {
          window.addEventListener('resize', resizeRenderer)
        }

        const manager = new THREE.LoadingManager()
        manager.onError = (url) => {
          console.error(`Interactive carabiner asset failed to load: ${url}`)
          if (!disposed) setLoadFailed(true)
        }
        const loader = new OBJLoader(manager)
        modelAbortController = new AbortController()

        async function loadModel() {
          try {
            const response = await fetch(`${MODEL_PATH}Carabiner.obj`, {
              signal: modelAbortController.signal,
            })

            if (!response.ok) {
              throw new Error(`Request failed with status ${response.status}.`)
            }

            const loadedModel = loader.parse(await response.text())
            if (disposed) {
              disposeObject(loadedModel)
              return
            }

            const originalBounds = new THREE.Box3().setFromObject(loadedModel)
            const originalSize = originalBounds.getSize(new THREE.Vector3())
            const orientedModel = new THREE.Group()
            orientedModel.add(loadedModel)

            if (originalSize.z > originalSize.y && originalSize.z > originalSize.x) {
              orientedModel.rotation.x = -Math.PI / 2
            } else if (
              originalSize.x > originalSize.y &&
              originalSize.x > originalSize.z
            ) {
              orientedModel.rotation.z = Math.PI / 2
            }

            orientedModel.updateMatrixWorld(true)
            const orientedBounds = new THREE.Box3().setFromObject(orientedModel)
            const orientedSize = orientedBounds.getSize(new THREE.Vector3())

            if (!Number.isFinite(orientedSize.y) || orientedSize.y <= 0) {
              console.error('Interactive carabiner OBJ has no usable geometry.')
              disposeObject(loadedModel)
              setLoadFailed(true)
              return
            }

            modelRoot = orientedModel
            modelSourceSize = orientedSize.clone()
            modelSourceCenter = orientedBounds.getCenter(new THREE.Vector3())
            modelSourceMaxY = orientedBounds.max.y
            fitModelToViewport()
            updateRestPosition()
            carabinerPivot.position.set(restX, restY, 0)

            const textureLoader = new THREE.TextureLoader(manager)
            const albedoMap = textureLoader.load(
              `${MODEL_PATH}CarabinerAlbedo.png`,
            )
            const metalnessMap = textureLoader.load(
              `${MODEL_PATH}CarabinerMetal.png`,
            )
            const normalMap = textureLoader.load(
              `${MODEL_PATH}CarabinerNormal.png`,
            )
            const roughnessMap = textureLoader.load(
              `${MODEL_PATH}CarabinerRough.png`,
            )
            albedoMap.colorSpace = THREE.SRGBColorSpace
            const modelMaterial = new THREE.MeshStandardMaterial({
              color: 0x9da6ad,
              map: albedoMap,
              metalnessMap,
              normalMap,
              roughnessMap,
              metalness: 0.95,
              roughness: 0.68,
            })
            modelMaterial.normalScale.set(0.3, 0.3)
            orientedModel.traverse((object) => {
              if (!object.isMesh) return

              const previousMaterials = Array.isArray(object.material)
                ? object.material
                : [object.material]
              previousMaterials.forEach((material) => material.dispose())
              object.material = modelMaterial
            })

            carabinerPivot.add(orientedModel)
            handle.dataset.modelReady = 'true'
            renderFrame()
            scheduleAnimation()

          } catch (error) {
            if (disposed || error.name === 'AbortError') return
            console.error('Interactive carabiner OBJ failed to load.', error)
            setLoadFailed(true)
          }
        }

        loadModel()
      } catch (error) {
        if (disposed) return
        console.error('Interactive carabiner renderer failed to initialize.', error)
        setLoadFailed(true)
      }
    }

    initializeScene()

    return () => {
      disposed = true
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
      modelAbortController?.abort()
      resizeObserver?.disconnect()
      window.removeEventListener('resize', resizeRenderer)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      motionPreference.removeEventListener('change', handleMotionPreferenceChange)
      handle.removeEventListener('pointerdown', dragStart)
      handle.removeEventListener('pointermove', dragMove)
      handle.removeEventListener('pointerup', dragEnd)
      handle.removeEventListener('pointercancel', dragEnd)
      handle.removeEventListener('lostpointercapture', dragEnd)
      handle.removeEventListener('keydown', moveWithKeyboard)
      handle.removeEventListener('blur', clearPointerInteraction)

      if (scene) disposeObject(scene)
      ropeMaterial?.dispose()
      environmentMap?.dispose()
      roomEnvironment?.dispose()
      renderer?.dispose()
    }
  }, [toggleTheme])

  return (
    <div className="interactive-carabiner">
      <canvas
        aria-hidden="true"
        className="interactive-carabiner__canvas"
        ref={canvasRef}
      />
      <button
        aria-label={`Karabiner interaktif, tema ${theme === 'dark' ? 'gelap' : 'terang'}. Seret untuk menggerakkan; Enter atau Spasi untuk mengganti tema.`}
        aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Enter Space"
        aria-pressed={theme === 'dark'}
        className="interactive-carabiner__handle"
        onClick={(event) => {
          if (event.detail === 0) toggleTheme()
        }}
        ref={handleRef}
        type="button"
      />
      <span aria-live="polite" className="interactive-carabiner__status">
        {loadFailed
          ? 'Model 3D carabiner gagal dimuat.'
          : announcement}
      </span>
    </div>
  )
}

export default InteractiveCarabiner
