<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const router = useRouter()

async function handleLogin() {
  errorMessage.value = ''
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Помилка входу')
    
    localStorage.setItem('user_token', data.token)
    alert('Вітаємо! Ви увійшли.')
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h2>🔑 Вхід</h2>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>Email</label>
          <input v-model="email" type="text" required>
        </div>
        <div class="form-group">
          <label>Пароль</label>
          <input v-model="password" type="password" required>
        </div>
        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
        
        <button type="submit" class="btn-login">Увійти</button>

        <p style="margin-top: 15px;">
          Немає акаунту? <router-link to="/register">Зареєструватися</router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-container { display: flex; justify-content: center; align-items: center; height: 70vh; }
.login-card { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); width: 100%; max-width: 400px; text-align: center; }
.form-group { margin-bottom: 15px; text-align: left; }
label { display: block; margin-bottom: 5px; font-weight: bold; }
input { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 5px; box-sizing: border-box; }
.btn-login { width: 100%; padding: 12px; background-color: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 1.1rem; margin-top: 10px; }
.error { color: red; margin-bottom: 10px; }
</style>