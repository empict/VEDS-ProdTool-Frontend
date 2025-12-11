<script setup>
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

function goBack() {
  router.go(-1)
}
</script>

<template>
  <header class="topnav">

    <!-- Professionele terug-knop -->
    <button
        v-if="route.meta.showBack"
        class="back-btn"
        @click="goBack"
        aria-label="Go back"
    >
      <svg viewBox="0 0 24 24" class="icon">
        <path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>

    <!-- Menu -->
    <nav class="menu">
      <ul>
        <li><a href="#">File</a></li>
        <li><a href="#">Edit</a></li>
        <li><a href="#">View</a></li>
      </ul>
    </nav>

    <!-- Titel -->
    <h1 class="title">{{ route.meta.title || "Production Tool" }}</h1>
  </header>
</template>

<style scoped>
.topnav {
  display: flex;
  align-items: center;
  justify-content: flex-start; /* <-- DIT IS DE FIX */
  background: linear-gradient(90deg, #f9fafb, #f3f4f6);
  padding: 0 24px;
  height: 56px;
  border-bottom: 1px solid #e5e7eb;
  position: relative;
}

/* Back button blijft links, maar neemt GEEN ruimte in */
.back-btn {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  padding: 6px;
  border-radius: 6px;
  cursor: pointer;
  color: #374151;
  transition: background 0.2s ease, transform 0.15s ease;
}

.back-btn:hover {
  background: #e5e7eb;
  transform: translateY(-50%) scale(1.05);
}

.back-btn .icon {
  width: 22px;
  height: 22px;
}

/* Menu in het midden — niet verschuiven door de back-button */
.menu {
  display: flex;
  margin-left: 48px; /* ruimte geven naast de terug-knop */
  flex: 1;
}

.menu ul {
  display: flex;
  gap: 24px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.menu a {
  text-decoration: none;
  color: #374151;
  font-weight: 500;
  font-size: 14px;
  padding: 6px 8px;
  border-radius: 6px;
  transition: background 0.2s, color 0.2s;
}

.menu a:hover {
  background: #e5e7eb;
  color: #111827;
}

/* Titel altijd perfect in het midden */
.title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  letter-spacing: 0.4px;
}

</style>
