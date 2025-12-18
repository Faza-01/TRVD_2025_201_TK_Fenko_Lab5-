import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import AddProductView from '../views/AddProductView.vue'
import RegisterView from '../views/RegisterView.vue' // 👈 1. Імпорт

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/about', name: 'about', component: () => import('../views/AboutView.vue') },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/add-product', name: 'add-product', component: AddProductView },
    
    // 👇 2. Новий маршрут
    { 
      path: '/register', 
      name: 'register', 
      component: RegisterView 
    }
  ]
})

export default router