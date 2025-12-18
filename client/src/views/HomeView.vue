<script setup>
import { ref, onMounted } from 'vue'

const products = ref([])
const isLoading = ref(true)

// Функція завантаження товарів
async function fetchProducts() {
  try {
    const res = await fetch('/api/products')
    if (res.ok) {
      products.value = await res.json()
    }
  } catch (err) {
    console.error('Помилка завантаження:', err)
  } finally {
    isLoading.value = false
  }
}

// Запускаємо при відкритті сторінки
onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="home-container">
    <h1>📢 Останні оголошення</h1>

    <div v-if="isLoading" class="loading">Завантаження...</div>

    <div v-else-if="products.length === 0" class="empty">
      <p>Оголошень поки немає. Станьте першим!</p>
      <router-link to="/add-product" class="btn-create">Створити оголошення</router-link>
    </div>

    <div v-else class="product-grid">
      <div v-for="product in products" :key="product._id" class="product-card">
        <div class="card-img-placeholder">📦</div>
        <div class="card-body">
          <h3>{{ product.title }}</h3>
          <p class="price">{{ product.price }} грн</p>
          <p class="desc">{{ product.description }}</p>
          
          <div class="card-footer">
            <span class="author" v-if="product.author">👤 {{ product.author.username || 'Користувач' }}</span>
            <button class="btn-details">Деталі</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

/* Сітка */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); /* Адаптивність */
  gap: 20px;
}

/* Картка */
.product-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.05);
  overflow: hidden;
  transition: transform 0.2s;
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0,0,0,0.1);
}

.card-img-placeholder {
  height: 150px;
  background-color: #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
}

.card-body {
  padding: 15px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

h3 {
  margin: 0 0 10px;
  font-size: 1.2rem;
}

.price {
  font-size: 1.3rem;
  font-weight: bold;
  color: #28a745;
  margin: 0 0 10px;
}

.desc {
  color: #666;
  font-size: 0.9rem;
  flex: 1; /* Розтягує опис, щоб футер був внизу */
  margin-bottom: 15px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #eee;
  padding-top: 10px;
  font-size: 0.85rem;
  color: #888;
}

.btn-details {
  background: #007bff;
  color: white;
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
}

.btn-details:hover {
  background: #0056b3;
}

.empty {
  text-align: center;
  padding: 50px;
  color: #777;
}

.btn-create {
  display: inline-block;
  margin-top: 10px;
  background: #28a745;
  color: white;
  padding: 10px 20px;
  text-decoration: none;
  border-radius: 5px;
}
</style>