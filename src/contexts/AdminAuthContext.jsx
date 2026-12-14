import { useCallback, useEffect, useRef, useState } from 'react'
import AdminAuthContext from './AdminAuthContext.js'
import { supabase } from '../lib/supabase.js'

export function AdminAuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    status: 'checking',
    user: null,
    error: null,
  })
  const requestId = useRef(0)

  const verifySession = useCallback(async (session) => {
    const currentRequestId = ++requestId.current

    if (!session) {
      setAuthState({ status: 'unauthenticated', user: null, error: null })
      return
    }

    setAuthState({ status: 'checking', user: session.user, error: null })

    try {
      const { data, error } = await supabase.rpc('is_ipama_admin')

      if (currentRequestId !== requestId.current) return

      if (error) {
        setAuthState({ status: 'error', user: session.user, error })
      } else if (data === true) {
        setAuthState({ status: 'authorized', user: session.user, error: null })
      } else {
        setAuthState({ status: 'unauthorized', user: session.user, error: null })
      }
    } catch (error) {
      if (currentRequestId === requestId.current) {
        setAuthState({ status: 'error', user: session.user, error })
      }
    }
  }, [])

  const refresh = useCallback(async () => {
    setAuthState((current) => ({ ...current, status: 'checking', error: null }))

    try {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        setAuthState({ status: 'error', user: null, error })
        return
      }

      await verifySession(data.session)
    } catch (error) {
      setAuthState({ status: 'error', user: null, error })
    }
  }, [verifySession])

  useEffect(() => {
    let active = true
    const initialRequestId = requestId.current
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const eventRequestId = ++requestId.current

        queueMicrotask(() => {
          if (active && eventRequestId === requestId.current) {
            void verifySession(session)
          }
        })
      },
    )

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || requestId.current !== initialRequestId) return

      if (error) {
        setAuthState({ status: 'error', user: null, error })
      } else {
        void verifySession(data.session)
      }
    }).catch((error) => {
      if (active && requestId.current === initialRequestId) {
        setAuthState({ status: 'error', user: null, error })
      }
    })

    return () => {
      active = false
      requestId.current += 1
      authListener.subscription.unsubscribe()
    }
  }, [verifySession])

  return (
    <AdminAuthContext.Provider value={{ ...authState, refresh }}>
      {children}
    </AdminAuthContext.Provider>
  )
}
