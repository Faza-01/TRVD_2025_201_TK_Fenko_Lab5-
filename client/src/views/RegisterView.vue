<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

async function handleRegister() {
  try {
    // Відправляємо дані на сервер
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.value,
        password: password.value
      })
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || 'Помилка реєстрації')
    }

    // Якщо успішно
    alert('✅ Реєстрація успішна! Тепер увійдіть.')
    router.push('/login') // Перекидаємо на сторінку входу

  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="auth-container">
    <div class="card">
      <h2>📝 Реєстрація</h2>
      
      <form @submit.prevent="handleRegister">
        <div class="group">
          <label>Email</label>
          <input v-model="email" type="email" placeholder="email@example.com" required>
        </div>

        <div class="group">
          <label>Пароль</label>
          <input v-model="password" type="password" placeholder="Придумайте пароль" required>
        </div>

        <p v-if="error" class="error-text">{{ error }}</p>

        <button type="submit" class="btn-primary">Зареєструватися</button>
      </form>

      <p class="link-text">
        Вже є акаунт? <router-link to="/login">Увійти</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 70vh;
}

.card {
  background: white;
  padding: 30px;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.group {
  margin-bottom: 15px;
  text-align: left;
}

label { display: block; margin-bottom: 5px; font-weight: bold; }

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  box-sizing: border-box;
}

.btn-primary {
  width: 100%;
  padding: 12px;
  background-color: #28a745; /* Зелений для реєстрації */
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1.1rem;
  margin-top: 10px;
}

.btn-primary:hover { background-color: #218838; }

.error-text { color: red; margin: 10px 0; }
.link-text { margin-top: 15px; font-size: 0.9rem; }
</style>