<template>
  <TopNav :title="navTitle" />
  <main class="page">
    <router-view />
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TopNav from './components/layout/TopNav.vue'
const route = useRoute()
const navTitle = computed(() => route.meta?.title || 'Production Tool')
</script>

<style scoped>
.page { max-width: 1200px; margin: 16px auto; padding: 0 16px; }
</style>