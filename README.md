# SmartStudent

SmartStudent — образовательная платформа для студентов и преподавателей. Проект включает веб-интерфейс, Spring Boot backend и набор статических страниц.

## Возможности

- личный кабинет студента;
- расписание занятий;
- журнал успеваемости и посещаемости;
- задания и отправка решений;
- индивидуальный учебный план;
- портфель и академическая справка;
- кабинет преподавателя;
- раздел GameHub с наградами и покупками;
- интерфейс на казахском и русском языках;
- сессионная аутентификация и разграничение ролей.

## Структура проекта

```text
SmartStudent/
├── backend/             # Spring Boot API
├── smartstudent-web/    # React + TypeScript + Vite
├── index.html           # Статическая главная страница
├── teacher.html         # Статическая страница преподавателя
├── gamehub.html         # Статическая страница GameHub
├── script.js
├── styles.css
├── store.js
├── manifest.json
├── service-worker.js
└── SmartStudent.apk
```

## Технологии

### Frontend

- React 18
- TypeScript
- Vite
- JavaScript и CSS для статических страниц
- PWA-манифест и Service Worker

### Backend

- Java 21
- Spring Boot 3.4
- Spring Security
- Spring Data JPA
- Flyway
- H2 для локальной разработки
- PostgreSQL для production

## Быстрый запуск

### 1. Backend

Для локального запуска backend нужна Java 21.

```powershell
cd backend
.\gradlew.bat bootRun
```

По умолчанию backend запускается с профилем `dev` и доступен по адресу:

```text
http://localhost:8080
```

В режиме `dev` используется локальная база H2 и автоматически создаются тестовые данные.

### 2. React frontend

```powershell
cd smartstudent-web
npm install
npm run dev
```

Frontend будет доступен по адресу:

```text
http://localhost:5173
```

Vite автоматически проксирует запросы `/api` на backend-порт `8080`.

## Тестовые учётные записи

Эти учётные записи создаются только для профиля `dev`:

| Роль | Email | Пароль |
|---|---|---|
| Студент | nurbi@arqa.edu.kz | Student123! |
| Студент | aidana@arqa.edu.kz | Student123! |
| Студент | alikhan@arqa.edu.kz | Student123! |
| Преподаватель | teacher@arqa.edu.kz | Teacher123! |
| Преподаватель | omarova@arqa.edu.kz | Teacher123! |

## Сборка

### React frontend

```powershell
cd smartstudent-web
npm run build
```

Готовые файлы будут помещены в директорию `smartstudent-web/dist`.

### GitHub Pages

Ветка `main` автоматически собирает React-приложение и публикует его на GitHub Pages через `.github/workflows/pages.yml`.

Адрес сайта:

```text
https://hoki0-0.github.io/SmartStudent/
```

### Backend

```powershell
cd backend
.\gradlew.bat build
```

## Production-профиль

Production-конфигурация использует PostgreSQL и переменные окружения. Пример доступен в файле `backend/.env.prod.example`.

Основные переменные:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `APP_SECURITY_PEPPER`
- `APP_CORS_ALLOWED_ORIGINS`
- `APP_COOKIE_SECURE`
- `APP_REQUIRE_SECURE_HEADERS`
- `APP_UPLOAD_DIR`

Перед публикацией замените все примеры паролей и секретов реальными значениями и не коммитьте секреты в репозиторий.
