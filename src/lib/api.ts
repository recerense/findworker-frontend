
import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios'

import { Capacitor } from '@capacitor/core'

// --------------------------------------------------
// API CONFIGURATION
// --------------------------------------------------

export const CLIENT_TYPE = Capacitor.isNativePlatform()
  ? 'CAPACITOR'
  : 'WEB'

export type ClientType = 'WEB' | 'CAPACITOR' | 'MOBILE' | 'API'

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (Capacitor.isNativePlatform()
    ? 'http://10.0.2.2:8000/api/v1'
    : `${window.location.protocol}//${window.location.hostname}:8000/api/v1`)

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// --------------------------------------------------
// TOKEN MANAGEMENT
// --------------------------------------------------

export function saveTokens(access: string, refresh: string) {
  localStorage.setItem('fw_access_token', access)
  localStorage.setItem('fw_refresh_token', refresh)
}

export function clearTokens() {
  localStorage.removeItem('fw_access_token')
  localStorage.removeItem('fw_refresh_token')
}

// --------------------------------------------------
// ERROR HANDLING
// --------------------------------------------------

type ApiErrorDetail = {
  detail?: string | { msg?: string }[]
}

function getErrorMessage(error: AxiosError<ApiErrorDetail>) {
  const detail = error.response?.data?.detail

  if (Array.isArray(detail)) {
    return detail
      .map(item => item.msg)
      .filter(Boolean)
      .join(', ')
  }

  if (typeof detail === 'string') {
    return detail
  }

  return error.message || 'Something went wrong. Please try again.'
}

// --------------------------------------------------
// REQUEST / RESPONSE INTERCEPTORS
// --------------------------------------------------

type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

let refreshPromise: Promise<string> | null = null

// Attach access token to every API request.
api.interceptors.request.use(config => {
  const token = localStorage.getItem('fw_access_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Refresh access token when the current one expires.
api.interceptors.response.use(
  response => response,

  async (error: AxiosError<ApiErrorDetail>) => {
    const originalRequest = error.config as RetryConfig | undefined

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/refresh')
    ) {
      return Promise.reject(new Error(getErrorMessage(error)))
    }

    const refreshToken = localStorage.getItem('fw_refresh_token')

    if (!refreshToken) {
      clearTokens()
      window.dispatchEvent(new Event('fw:session-expired'))

      return Promise.reject(
        new Error('Session expired. Please log in again.')
      )
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${API_BASE}/auth/refresh`,
            { refresh_token: refreshToken },
            { timeout: 15000 }
          )
          .then(response => {
            const {
              access_token,
              refresh_token,
            } = response.data

            saveTokens(access_token, refresh_token)

            return access_token as string
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const newAccessToken = await refreshPromise

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`

      return api(originalRequest)

    } catch {
      clearTokens()
      window.dispatchEvent(new Event('fw:session-expired'))

      return Promise.reject(
        new Error('Session expired. Please log in again.')
      )
    }
  }
)

// --------------------------------------------------
// TYPES
// --------------------------------------------------

export type AccountType = 'CUSTOMER' | 'WORKER'

export type OTPPurpose =
  | 'VERIFY_EMAIL'
  | 'VERIFY_PHONE'
  | 'LOGIN'
  | 'PASSWORD_RESET'

export type OTPRequestResponse = {
  message: string
  challenge_id: string
}

export type OTPVerifyResponse = {
  message?: string
  purpose?: OTPPurpose
  access_token?: string
  refresh_token?: string
  token_type?: string
  expires_in?: number
}

export type ServiceCategory = {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
}

export type Account = {
  id: string
  account_type: AccountType
  email: string | null
  phone: string | null
  is_email_verified: boolean
  is_phone_verified: boolean
  is_active: boolean
}

export type WorkerProfile = {
  id: string
  account_id: string
  full_name: string
  bio: string | null
  experience_years: number
  profile_photo_url: string | null
  verification_status: string
  is_active: boolean
}

export type JobRequest = {
  id: string
  title: string
  description: string
  category_name: string
  approximate_location: string
  distance_km: number
  status: string
  created_at: string
}

// --------------------------------------------------
// AUTHENTICATION API
// --------------------------------------------------

export const authApi = {
  register: (payload: {
    account_type: AccountType
    email?: string
    phone?: string
    password?: string
  }) =>
    api.post('/auth/register', payload),

  login: (payload: {
    account_type: AccountType
    email: string
    password: string
    client_type: ClientType
  }) =>
    api.post<{
      access_token: string
      refresh_token: string
      token_type: string
      expires_in: number
    }>('/auth/login', payload),

  me: () =>
    api.get<Account>('/auth/me'),

  refresh: (refresh_token: string) =>
    api.post('/auth/refresh', { refresh_token }),

  logout: () =>
    api.post('/auth/logout'),

  requestOtp: (payload: {
    account_type: AccountType
    destination: string
    purpose: OTPPurpose
    client_type: ClientType
  }) =>
    api.post<OTPRequestResponse>(
      '/auth/otp/request',
      payload
    ),

  verifyOtp: (payload: {
    challenge_id: string
    otp: string
    client_type: ClientType
  }) =>
    api.post<OTPVerifyResponse>(
      '/auth/otp/verify',
      payload
    ),

  logoutAll: () =>
    api.post('/auth/logout-all'),
}

// --------------------------------------------------
// CATALOG API
// --------------------------------------------------

export const catalogApi = {
  categories: () =>
    api.get<ServiceCategory[]>('/catalog/categories'),
}

// --------------------------------------------------
// WORKER API
// --------------------------------------------------

export const workerApi = {
  profile: () =>
    api.get<WorkerProfile>('/worker/profile'),

  createProfile: (payload: {
    full_name: string
    bio?: string
    experience_years: number
    profile_photo_url?: string
  }) =>
    api.post<WorkerProfile>('/worker/profile', payload),

  updateProfile: (
    payload: Partial<
      Pick<
        WorkerProfile,
        'full_name' |
        'bio' |
        'experience_years' |
        'profile_photo_url'
      >
    >
  ) =>
    api.put<WorkerProfile>('/worker/profile', payload),

  deactivateProfile: () =>
    api.delete('/worker/profile'),

  categories: () =>
    api.get<ServiceCategory[]>('/worker/categories'),

  setCategories: (category_ids: string[]) =>
    api.put<ServiceCategory[]>('/worker/categories', {
      category_ids,
    }),

  skills: () =>
    api.get<{ skills: string[] }>('/worker/skills'),

  setSkills: (skills: string[]) =>
    api.put<{ skills: string[] }>('/worker/skills', {
      skills,
    }),

  availability: () =>
    api.get<{
      is_available: boolean
      weekly_schedule: unknown[]
    }>('/worker/availability'),

  setAvailabilityStatus: (is_available: boolean) =>
    api.patch('/worker/availability/status', {
      is_available,
    }),

  setAvailability: (payload: {
    weekly_schedule: unknown[]
  }) =>
    api.put('/worker/availability', payload),

  pricing: () =>
    api.get<{
      pricing_type: string
      amount: number
      currency: string
      notes: string | null
    }>('/worker/pricing'),

  setPricing: (payload: {
    pricing_type: 'hourly' | 'daily' | 'fixed'
    amount: number
    currency: string
    notes?: string
  }) =>
    api.put('/worker/pricing', payload),
}

// --------------------------------------------------
// WORKER JOB REQUEST API
// --------------------------------------------------

export const jobsApi = {
  nearby: (params: {
    latitude: number
    longitude: number
    radius_km?: number
    page?: number
    page_size?: number
  }) =>
    api.get<{
      items: JobRequest[]
      total: number
      page: number
      page_size: number
      total_pages: number
    }>('/worker/requests', { params }),

  detail: (
    id: string,
    params: {
      latitude: number
      longitude: number
      radius_km?: number
    }
  ) =>
    api.get<JobRequest>(
      `/worker/requests/${id}`,
      { params }
    ),

  apply: (id: string) =>
    api.post(`/worker/requests/${id}/apply`),

  accept: (id: string) =>
    api.post(`/worker/requests/${id}/accept`),

  reject: (id: string) =>
    api.post(`/worker/requests/${id}/reject`),
}
