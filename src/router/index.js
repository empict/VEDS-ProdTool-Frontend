import { createRouter, createWebHistory } from 'vue-router'

// Gebruik RELATIEVE paden
import ProductionToolPage from '../pages/ProductionToolPage.vue'
import KoppelDbConfigPage from '../pages/KoppelDbConfigPage.vue'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            name: 'home',
            component: ProductionToolPage,
            meta: {
                title: 'Production Tool',
                showBack: false      // ⬅️ Geen back button op home
            }
        },
        {
            path: '/db-config',
            name: 'db-config',
            component: KoppelDbConfigPage,
            meta: {
                title: 'KoppelDBConfiger',
                showBack: true       // ⬅️ Back button tonen
            }
        }
    ],
})

// Optioneel: titel automatisch updaten
router.afterEach((to) => {
    document.title = to.meta.title || 'Production Tool'
})

export default router
