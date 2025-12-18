<script setup>
import { ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'

// Змінна стану: чи відкрита шторка (true/false)
const isMenuOpen = ref(false)

// Функція для перемикання меню
function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}
</script>

<template>
  <div class="app-container">

    <header>
      <div class="header-content">
        
        <div class="logo">
          🛍️ Сервіс оголошень
        </div>

        <button class="menu-btn" @click="toggleMenu">
          ☰ Меню
        </button>

        <div class="actions">
          <RouterLink to="/add-product" class="btn-add">+ Опублікувати</RouterLink>
        </div>
      </div>

      <nav class="dropdown-menu" :class="{ 'open': isMenuOpen }">
        <RouterLink to="/" class="menu-item" @click="toggleMenu">🏠 Головна</RouterLink>
        <RouterLink to="/about" class="menu-item" @click="toggleMenu">ℹ️ Про нас</RouterLink>
        <hr class="divider">
        <RouterLink to="/login" class="menu-item" @click="toggleMenu">🔑 Увійти</RouterLink>
      </nav>

    </header>

    <main>
      <RouterView />
    </main>

    <footer>
      <p>&copy; 2025 Всі права захищено</p>
    </footer>

  </div>
</template>

<style>
/* Скидання стилів браузера */
body {
  margin: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f4f4f9;
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* --- ШАПКА --- */
header {
  background-color: #007bff; /* Твій синій колір */
  color: white;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  height: 60px;
  position: relative;
  z-index: 101; 
  background-color: #007bff; 
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.logo {
  font-size: 1.3rem;
  font-weight: bold;
}

/* Кнопка "Гамбургер" */
.menu-btn {
  background: transparent;
  border: 1px solid rgba(255,255,255,0.5);
  color: white;
  padding: 6px 12px;
  font-size: 1rem;
  cursor: pointer;
  border-radius: 4px;
}

.menu-btn:hover {
  background: rgba(255,255,255,0.2);
}

/* Кнопка "Опублікувати" */
.btn-add {
  background: white;
  color: #007bff;
  padding: 8px 15px;
  text-decoration: none;
  border-radius: 20px;
  font-weight: bold;
  font-size: 0.95rem;
  transition: background 0.2s;
}

.btn-add:hover {
  background: #f0f0f0;
}

/* --- ШТОРКА (Dropdown) --- */
.dropdown-menu {
  background-color: #0062cc; /* Трохи темніший фон для меню */
  overflow: hidden;
  max-height: 0; /* Спочатку сховано */
  transition: max-height 0.4s ease-in-out; /* Плавна анімація */
  display: flex;
  flex-direction: column;
  position: absolute;
  width: 100%;
  left: 0;
  top: 60px; /* Висота хедера */
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

/* Цей клас додається Vue, коли меню відкрите */
.dropdown-menu.open {
  max-height: 300px; /* Достатня висота для всіх пунктів */
}

.menu-item {
  color: white;
  text-decoration: none;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  transition: background 0.2s;
  text-align: center; /* Центруємо текст у мобільному меню */
}

.menu-item:hover {
  background-color: rgba(255,255,255,0.15);
}

.divider {
  border: 0;
  border-top: 1px solid rgba(255,255,255,0.2);
  margin: 0;
}

/* --- РЕШТА --- */
main {
  flex: 1;
  padding: 20px;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  box-sizing: border-box;
}

footer {
  background: #333;
  color: #bbb;
  text-align: center;
  padding: 20px;
  margin-top: auto;
}
</style>