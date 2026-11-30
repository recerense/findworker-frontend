
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'

import {
  authApi,
  clearTokens,
  saveTokens,
  CLIENT_TYPE,
  type Account,
  type AccountType,
} from './api'

// --------------------------------------------------
// AUTH CONTEXT TYPES
// --------------------------------------------------

type AuthContextValue = {
  account: Account | null
  loading: boolean
  signIn: (
    email: string,
    password: string,
    type: AccountType
  ) => Promise<void>
  signOut: () => Promise<void>
  reload: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

// --------------------------------------------------
// AUTH PROVIDER
// --------------------------------------------------

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null)
  const [loading, setLoading] = useState(true)

  // ------------------------------------------------
  // RESTORE / RELOAD SESSION
  // ------------------------------------------------

  const reload = useCallback(async () => {
    const accessToken = localStorage.getItem('fw_access_token')

    if (!accessToken) {
      setAccount(null)
      setLoading(false)
      return
    }

    try {
      const { data } = await authApi.me()
      setAccount(data)
    } catch {
      clearTokens()
      setAccount(null)
    } finally {
      setLoading(false)
    }
  }, [])

  // ------------------------------------------------
  // INITIAL SESSION RESTORATION
  // ------------------------------------------------

  useEffect(() => {
    void reload()
  }, [reload])

  // ------------------------------------------------
  // HANDLE EXPIRED SESSION
  // ------------------------------------------------

  useEffect(() => {
    const handleSessionExpired = () => {
      clearTokens()
      setAccount(null)
      setLoading(false)
    }

    window.addEventListener(
      'fw:session-expired',
      handleSessionExpired
    )

    return () => {
      window.removeEventListener(
        'fw:session-expired',
        handleSessionExpired
      )
    }
  }, [])

  // ------------------------------------------------
  // SIGN IN
  // ------------------------------------------------

  const signIn = async (
    email: string,
    password: string,
    type: AccountType
  ) => {
    setLoading(true)

    try {
      const { data } = await authApi.login({
        email,
        password,
        account_type: type,
        client_type: CLIENT_TYPE,
      })

      saveTokens(data.access_token, data.refresh_token)

      const me = await authApi.me()

      setAccount(me.data)
    } catch (error) {
      clearTokens()
      setAccount(null)
      throw error
    } finally {
      setLoading(false)
    }
  }

  // ------------------------------------------------
  // SIGN OUT
  // ------------------------------------------------

  const signOut = async () => {
    try {
      await authApi.logout()
    } catch {
      // Clear the local session even if the API logout fails.
    } finally {
      clearTokens()
      setAccount(null)
    }
  }

  // ------------------------------------------------
  // CONTEXT VALUE
  // ------------------------------------------------

  return (
    <AuthContext.Provider
      value={{
        account,
        loading,
        signIn,
        signOut,
        reload,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// --------------------------------------------------
// AUTH HOOK
// --------------------------------------------------

export function useAuth() {
  const value = useContext(AuthContext)

  if (!value) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return value
}
