const API_BASE_URL = 'http://localhost:8155/api'

export const apiService = {
    // Test verbinding met backend
    async testConnection() {
        try {
            const response = await fetch(`${API_BASE_URL}/test`)
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return await response.json()
        } catch (error) {
            console.error('Error testing connection:', error)
            throw error
        }
    },

    // Health check
    async healthCheck() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`)
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return await response.json()
        } catch (error) {
            console.error('Error checking health:', error)
            throw error
        }
    },

    // Echo bericht naar backend
    async echoMessage(message) {
        try {
            const response = await fetch(`${API_BASE_URL}/echo`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(message)
            })
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return await response.json()
        } catch (error) {
            console.error('Error sending message:', error)
            throw error
        }
    }
}
