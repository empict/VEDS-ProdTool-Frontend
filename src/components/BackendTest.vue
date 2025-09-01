<template>
  <div class="backend-test">
    <h2>Backend Communicatie Test</h2>
    
    <!-- Status sectie -->
    <div class="status-section">
      <h3>Backend Status</h3>
      <div v-if="loading" class="loading">Laden...</div>
      <div v-else-if="error" class="error">{{ error }}</div>
      <div v-else-if="healthData" class="success">
        <p><strong>Status:</strong> {{ healthData.status }}</p>
        <p><strong>Service:</strong> {{ healthData.service }}</p>
        <p><strong>Poort:</strong> {{ healthData.port }}</p>
      </div>
      <button @click="checkHealth" :disabled="loading">Check Health</button>
    </div>

    <!-- Test verbinding sectie -->
    <div class="test-section">
      <h3>Test Verbinding</h3>
      <div v-if="testLoading" class="loading">Testen...</div>
      <div v-else-if="testError" class="error">{{ testError }}</div>
      <div v-else-if="testData" class="success">
        <p><strong>Bericht:</strong> {{ testData.message }}</p>
        <p><strong>Status:</strong> {{ testData.status }}</p>
        <p><strong>Timestamp:</strong> {{ new Date(testData.timestamp).toLocaleString() }}</p>
      </div>
      <button @click="testConnection" :disabled="testLoading">Test Verbinding</button>
    </div>

    <!-- Echo bericht sectie -->
    <div class="echo-section">
      <h3>Echo Bericht</h3>
      <div class="input-group">
        <input 
          v-model="message" 
          placeholder="Typ een bericht..." 
          @keyup.enter="sendMessage"
        />
        <button @click="sendMessage" :disabled="echoLoading || !message.trim()">
          Verstuur
        </button>
      </div>
      <div v-if="echoLoading" class="loading">Versturen...</div>
      <div v-else-if="echoError" class="error">{{ echoError }}</div>
      <div v-else-if="echoData" class="success">
        <p><strong>Antwoord:</strong> {{ echoData.message }}</p>
        <p><strong>Ontvangen data:</strong></p>
        <pre>{{ JSON.stringify(echoData.receivedData, null, 2) }}</pre>
        <p><strong>Timestamp:</strong> {{ new Date(echoData.timestamp).toLocaleString() }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { apiService } from '../services/api.js'

// Reactive data
const loading = ref(false)
const error = ref(null)
const healthData = ref(null)

const testLoading = ref(false)
const testError = ref(null)
const testData = ref(null)

const echoLoading = ref(false)
const echoError = ref(null)
const echoData = ref(null)
const message = ref('')

// Methods
const checkHealth = async () => {
  try {
    loading.value = true
    error.value = null
    healthData.value = await apiService.healthCheck()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const testConnection = async () => {
  try {
    testLoading.value = true
    testError.value = null
    testData.value = await apiService.testConnection()
  } catch (err) {
    testError.value = err.message
  } finally {
    testLoading.value = false
  }
}

const sendMessage = async () => {
  if (!message.value.trim()) return
  
  try {
    echoLoading.value = true
    echoError.value = null
    echoData.value = await apiService.echoMessage({ 
      message: message.value,
      timestamp: new Date().toISOString()
    })
    message.value = '' // Clear input after sending
  } catch (err) {
    echoError.value = err.message
  } finally {
    echoLoading.value = false
  }
}

// Auto-check health on mount
onMounted(() => {
  checkHealth()
})
</script>

<style scoped>
.backend-test {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.status-section,
.test-section,
.echo-section {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #f9f9f9;
}

h2 {
  color: #333;
  text-align: center;
  margin-bottom: 30px;
}

h3 {
  color: #555;
  margin-bottom: 15px;
}

.loading {
  color: #007bff;
  font-style: italic;
}

.error {
  color: #dc3545;
  background-color: #f8d7da;
  padding: 10px;
  border-radius: 4px;
  margin: 10px 0;
}

.success {
  color: #155724;
  background-color: #d4edda;
  padding: 15px;
  border-radius: 4px;
  margin: 10px 0;
}

button {
  background-color: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  margin: 5px;
}

button:hover:not(:disabled) {
  background-color: #0056b3;
}

button:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.input-group {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

pre {
  background-color: #f8f9fa;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
}
</style>
