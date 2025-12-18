<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const title = ref('')
const description = ref('')
const price = ref('')
const router = useRouter()

async function handlePublish() {
  // 1. Дістаємо токен, який ми зберегли при вході
  const token = localStorage.getItem('user_token')

  if (!token) {
    alert('Спочатку треба увійти!')
    router.push('/login')
    return
  }

  try {
    // 2. Відправляємо запит на створення
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token // 🔑 ОСЬ ТУТ МАГІЯ!
      },
      body: JSON.stringify({
        title: title.value,
        description: description.value,
        price: Number(price.value)
      })
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || 'Помилка створення')
    }

    // 3. Якщо все ок — вітаємо і кидаємо на головну
    alert('✅ Товар успішно опубліковано!')
    router.push('/')

  } catch (err) {
    alert('Помилка: ' + err.message)
  }
}
</script>

<template>
  <div class="form-container">
    <h2>📝 Нове оголошення</h2>
    
    <form @submit.prevent="handlePublish" class="add-form">
      <div class="group">
        <label>Назва товару</label>
        <input v-model="title" type="text" placeholder="Наприклад: iPhone 12" required>
      </div>

      <div class="group">
        <label>Опис</label>
        <textarea v-model="description" placeholder="Деталі товару..." required></textarea>
      </div>

      <div class="group">
        <label>Ціна (грн)</label>
        <input v-model="price" type="number" placeholder="0" required>
      </div>

      <button type="submit" class="btn-submit">Опублікувати</button>
    </form>
  </div>
</template>

<style scoped>
.form-container {
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

h2 { text-align: center; color: #333; }

.group { margin-bottom: 15px; }

label { display: block; margin-bottom: 5px; font-weight: bold; }

input, textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
  font-family: inherit;
}

textarea { height: 100px; resize: vertical; }

.btn-submit {
  width: 100%;
  padding: 12px;
  background-color: #28a745; /* Зелена кнопка */
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1.1rem;
  cursor: pointer;
}

.btn-submit:hover { background-color: #218838; }
</style>