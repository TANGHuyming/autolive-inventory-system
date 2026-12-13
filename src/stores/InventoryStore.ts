import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiClient } from '@/api'
import { toast } from 'vue-sonner'

export const useInventoryStore = defineStore('inventory', () => {
  const items = ref<any[]>([])
  const itemSummary = ref({})
  const makes = ref([])
  const item = ref()
  const error = ref()
  const loading = ref(false)
  const success = ref()

  const toItemSummary = (summary: any) => {
    const newSummary = Object.entries(summary).map(([key, value]) => {
      const keyName = key.replace(/_(.)/g, (_, letter) => letter.toUpperCase())
      return {
        key: keyName,
        [keyName]: value,
      }
    })
    return newSummary
  }

  const fetchItemSummary = async () => {
    loading.value = true
    error.value = null

    try {
      const response = await apiClient.get('/inventories/summary')

      const data = response.data

      if (data.success) {
        itemSummary.value = toItemSummary(data.data)
      } else {
        throw new Error(data.data.length > 0 ? data.data : data.message)
      }

      return
    } catch (err: any) {
      console.error(err)
      error.value = {
        message: err.message,
      }
      toast.error('Error!', { description: err.message, position: 'top-center' })
    } finally {
      loading.value = false
    }
  }

  const fetchItems = async (params = {}) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiClient.get('/inventories', {
        params: params,
      })

      const data = response.data
      if (data.success) {
        const pagination = data.meta.pagination
        items.value = data.data.map((i: any, index: number) => ({
          ...i,
          no: index + 1 + (pagination.current_page - 1) * pagination.limit,
        }))
      }

      return data
    } catch (err: any) {
      console.error(err)
      error.value = {
        message: err,
      }
      toast.error('Error!', { description: err.message, position: 'top-center' })
    } finally {
      loading.value = false
    }
  }

  const fetchItemDetails = async (itemId: any, params: any) => {
    loading.value = true
    item.value = null
    error.value = null
    success.value = null

    try {
      const response = await apiClient.get(`/inventories/${itemId}`, {
        params: params,
      })

      const data = response.data

      if (data.success) {
        success.value = {
          success: true,
          message: data.message,
        }

        item.value = data.data
      } else {
        throw new Error(data.data || data.message)
      }

      return
    } catch (err: any) {
      console.error(err)
      error.value = {
        success: false,
        message: err.message,
      }
      toast.error('Error!', { description: err.message, position: 'top-center' })
    } finally {
      loading.value = false
      setTimeout(() => {
        error.value = null
        success.value = null
      }, 3000)
    }
  }

  const fetchMakes = async (params: any) => {
    error.value = null
    try {
      const response = await apiClient.get('/makes', {
        params: params,
      })
      const data = response.data
      if (data.success) {
        makes.value = data.data
      }

      return
    } catch (err: any) {
      console.error(err)
      error.value = {
        message: err.message,
      }
      toast.error('Error!', { description: err.message, position: 'top-center' })
    }
  }

  const bulkCreateItems = async (payload: any) => {
    loading.value = true
    error.value = null
    try {
      const response = await apiClient.post('/inventories', payload)

      const data = response.data

      if (data.success) {
        toast.success('Success!', { description: data.message, position: 'top-center' })
      } else {
        throw new Error(data.data.length === 0 ? data.message : data.data)
      }
    } catch (err: any) {
      console.error(err)
      error.value = {
        message: err.message,
      }
      toast.error('Error!', { description: err.message, position: 'top-center' })
    } finally {
      loading.value = false
    }
  }

  const updateItem = async (itemId: any, payload: any) => {
    loading.value = true
    error.value = null
    try {
      const response = await apiClient.post(`/inventories/${itemId}`, payload)

      const data = response.data

      if (data.success) {
        toast.success('Success!', { description: data.message, position: 'top-center' })
      } else {
        throw new Error(data.data.length === 0 ? data.message : data.data)
      }
    } catch (err: any) {
      console.error(err)
      error.value = {
        message: err.message,
      }
      toast.error('Error!', { description: err.message, position: 'top-center' })
    } finally {
      loading.value = false
    }
  }

  const deleteItem = async (itemId: any) => {
    try {
      const response = await apiClient.delete(`/inventories/${itemId}`)

      const data = response.data

      if (data.success) {
        toast.success('Success!', { description: data.message, position: 'top-center' })
      } else {
        throw new Error(data.data.length === 0 ? data.message : data.data)
      }
    } catch (err: any) {
      console.error(err)
      error.value = {
        message: err.message,
      }
      toast.error('Error!', { description: err.message, position: 'top-center' })
    }
  }

  return {
    items,
    itemSummary,
    makes,
    item,
    error,
    success,
    loading,
    fetchItems,
    fetchItemSummary,
    fetchItemDetails,
    fetchMakes,
    bulkCreateItems,
    updateItem,
    deleteItem,
  }
})
