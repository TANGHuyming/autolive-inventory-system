import axios from 'axios'
import router from '@/router'

export const webClient = axios.create({
  baseURL: import.meta.env.VITE_PRODUCTION_URL || import.meta.env.VITE_DEV_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

export const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_PRODUCTION_URL || import.meta.env.VITE_DEV_URL}/api`,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json'
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      router.push('/login')
    }
    return Promise.reject(error)
  },
)
