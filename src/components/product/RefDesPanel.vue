<template>
  <section class="card">
    <h3>Find RefDes</h3>
    <div class="stack">
      <div class="row">
        <input class="input" v-model="query" placeholder="e.g. R12, C3, U1…" @keyup.enter="find" />
        <button class="btn" @click="find">Find</button>
      </div>
      <button class="btn ghost" @click="$emit('add-mp')">Add MP</button>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
const emit = defineEmits(['find','add-mp'])
const query = ref('')
function find(){ emit('find', query.value.trim()) }
</script>

<style scoped>
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px}
h3{margin:0 0 10px 0;font-size:16px;font-weight:600}
.row{display:flex;gap:8px}
.stack{display:flex;flex-direction:column;gap:8px}
.input{flex:1;height:36px;padding:0 10px;border:1px solid #d1d5db;border-radius:8px;background:#f9fafb}
.btn{height:36px;padding:0 12px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;cursor:pointer}
.ghost{background:#f9fafb}
</style>
