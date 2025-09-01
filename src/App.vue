<script setup>
import BackendTest from './components/BackendTest.vue'
</script>

<template>
  <div id="app">
    <header>
      <h1>VEDS Prodtool</h1>
      <p>Frontend + Backend Communicatie Demo</p>
    </header>
    
    <main>
      <BackendTest />
    </main>
  </div>
</template>

<style>
#app {
  font-family: Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  margin: 0;
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

header {
  text-align: center;
  margin-bottom: 40px;
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

header h1 {
  margin: 0 0 10px 0;
  color: #007bff;
}

header p {
  margin: 0;
  color: #666;
  font-size: 16px;
}

main {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
