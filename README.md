# 🔐 SecureVPN MiniApp

Стильное VPN-приложение для Telegram MiniApp с анимацией защищённой планеты, неоновыми эффектами и системой управления подписками.

![Theme](https://img.shields.io/badge/theme-dark%20neon-0a0a0f)
![Platform](https://img.shields.io/badge/platform-Telegram%20MiniApp-0088cc)

## ✨ Возможности

- 🌍 **Анимация защищённой планеты** — интерактивный Canvas с вращающимися кольцами, щитами и потоками данных
- 🔗 **Копирование подписки** — мгновенное копирование ссылки на подписку в буфер обмена
- 💎 **Экран тарифов** — горизонтальный слайдер с карточками тарифов (Basic, Premium, Ultra)
- 📋 **Детали подписки** — полная информация о подписке с анимированным эффектом печати текста
- 📖 **Инструкции** — пошаговое руководство по настройке на разных устройствах
- 🎨 **Неоновый дизайн** — тёмная тема с плавными градиентами и свечением
- 📳 **Haptic Feedback** — виброотклик при взаимодействии через Telegram WebApp API

## 🚀 Быстрый старт

### Локальное тестирование

```bash
# Перейти в директорию проекта
cd vpn-miniapp

# Запустить локальный сервер (Python 3)
python3 -m http.server 8080

# Или Node.js
npx serve .
```

Откройте `http://localhost:8080` в браузере.

### Развёртывание в Telegram

1. **Подготовьте бота через @BotFather:**
   - Создайте нового бота или используйте существующего
   - Введите `/mybots` → выберите бота → `Bot Settings` → `Menu Button` → `Configure menu button`
   - Укажите URL вашего хостинга (например, через GitHub Pages, Vercel, Netlify)

2. **Хостинг (рекомендуется):**
   - **GitHub Pages** — бесплатно, push в репозиторий
   - **Vercel** — бесплатно, авто-деплой из Git
   - **Netlify** — бесплатно, drag-and-drop загрузка
   - **Cloudflare Pages** — бесплатно, CDN по всему миру

3. **HTTPS обязателен** — Telegram требует защищённое соединение для MiniApp

## 📁 Структура проекта

```
vpn-miniapp/
├── index.html          # Главная страница (все экраны)
├── style.css           # Стили, анимации, эффекты
├── script.js           # Логика, Canvas-анимация, Telegram API
├── assets/             # Изображения и иконки
└── README.md           # Документация
```

## 🎨 Дизайн-система

| Элемент | Значение |
|---------|----------|
| Фон | `#0a0a0f` — глубокий чёрный |
| Карточки | `#1a1a2e` — тёмно-синий |
| Акцент 1 | `#00ff88` — неоновый зелёный |
| Акцент 2 | `#00d4ff` — неоновый синий |
| Акцент 3 | `#a855f7` — неоновый фиолетовый |
| Шрифт заголовков | Orbitron |
| Шрифт текста | Inter |

## 🔧 Настройка подписки

Для использования реальной подписки отредактируйте объект `appData` в `script.js`:

```javascript
const appData = {
    subscription: {
        link: 'ВАША_ССЫЛКА_НА_ПОДПИСКУ',
        plan: 'Premium Shield',
        expires: '15.06.2026',
        // ...
    }
};
```

## 📱 Поддерживаемые платформы

- iOS 12+ (Safari)
- Android 8+ (Chrome)
- Telegram Desktop
- Telegram Web

## 🔗 Интеграция с бэкендом

Для подключения реального API замените статические данные на динамические запросы:

```javascript
// Пример загрузки данных пользователя
async function loadUserData() {
    const response = await fetch('https://your-api.com/user', {
        headers: { 'Authorization': `Bearer ${tg.initDataUnsafe.user.id}` }
    });
    const data = await response.json();
    appData.subscription = data.subscription;
    updateUI();
}
```

## 📄 Лицензия

MIT License — свободное использование и модификация.

---

**Разработано для Telegram MiniApp Platform**
