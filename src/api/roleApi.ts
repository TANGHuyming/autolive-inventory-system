import { apiClient } from '@/api'

function formatName(name: string) {
  const words = name.split('_')
  const formattedWords = words.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  return formattedWords.join(' ')
}

function mapRole(role: any) {
  return {
    id: role.role_id,
    name: formatName(role.role_name),
    description: role.role_description,
  }
}

export async function getRoles() {
  const response = await apiClient.get('/roles')

  console.log('getRoles response:', response.data)

  return response.data.data.map((role: any) => mapRole(role))
}
