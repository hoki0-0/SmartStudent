# SmartStudent

SmartStudent — единая образовательная платформа кампуса для студентов и преподавателей с сервером на **Java 21 + Spring Boot** и полноценным веб-интерфейсом (кабинет студента со всеми сервисами, кабинет преподавателя и арена **Game Hub**).

## Возможности

- **Кабинет студента:** главная панель с живым таймером пар, дневник и журнал успеваемости, задания с реальной загрузкой файлов на сервер, 3D флеш-карточки, бесплатная библиотека, магазин кампуса, цифровой кошелёк, запись к преподавателям, студбилет и фоновый плеер.
- **Кабинет преподавателя:** журнал групп и посещаемость, проверка сданных работ со скачиванием файлов, публикация новых заданий и объявлений в БД, рассмотрение заявок «Свитка Времени (+24ч)», QR/PIN-перекличка и выдача наград студентам.
- **Game Hub:** квиз-спринт, PvP-арена, матрица памяти, рейд-босс, магазин наград, кланы и серверный лидерборд с сохранением XP, уровня и крон в базе данных.
- **Безопасность:** Spring Security 6, HttpOnly-сессия (`SS_SESSION`), CSRF-защита, BCrypt, проверка сигнатур загружаемых файлов (magic bytes), ограничение попыток входа (`429`) и разграничение прав студента/преподавателя на уровне данных.
- **Двуязычный интерфейс:** казахский (`ҚАЗ`) и русский (`РУС`).

## Структура проекта

```text
SmartStudent/
├── backend/       # Сервер Spring Boot API + база данных (H2 в dev / PostgreSQL в prod)
├── frontend/      # Веб-интерфейс SmartStudent (index.html, teacher.html, gamehub.html, store.js, script.js)
├── mobile/        # Готовый Android-установщик (SmartStudent.apk)
└── start.bat      # Запуск всего проекта в 1 клик (Windows)
```

## Быстрый запуск на компьютере

### Способ 1 — В один клик (Windows)
Запустите файл **`start.bat`** двойным кликом. Через несколько секунд откроется браузер по адресу:

```text
http://localhost:8080
```

### Способ 2 — Через терминал
```powershell
cd backend
.\gradlew.bat bootRun
```
Сервер одновременно запускает API и раздаёт интерфейс `frontend/` на `http://localhost:8080`.

## Тестовые учётные записи (`dev`-профиль)

| Роль | Email | Пароль |
|---|---|---|
| Студент | `nurbi@arqa.edu.kz` | `Student123!` |
| Студент | `aidana@arqa.edu.kz` | `Student123!` |
| Студент | `alikhan@arqa.edu.kz` | `Student123!` |
| Преподаватель | `teacher@arqa.edu.kz` | `Teacher123!` |
| Преподаватель | `omarova@arqa.edu.kz` | `Teacher123!` |

## Сборка единого JAR для хостинга (Production)

При сборке Gradle автоматически упаковывает папку `frontend/` внутрь серверного JAR-файла:

```powershell
cd backend
.\gradlew.bat build
```

Готовый файл `backend/build/libs/smartstudent-backend-0.1.0.jar` содержит и сервер, и сайт. Для запуска в production используйте PostgreSQL и переменные окружения из `backend/.env.prod.example`:

- `SPRING_PROFILES_ACTIVE=prod`
- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `APP_SECURITY_PEPPER` (минимум 32 символа)
- `APP_CORS_ALLOWED_ORIGINS`
- `APP_COOKIE_SECURE=true`
- `APP_UPLOAD_DIR`

## Облачный деплой 24/7 (Render Blueprint)

В корне проекта уже настроены `Dockerfile` и `render.yaml`:
1. Зайдите на https://dashboard.render.com через GitHub.
2. Нажмите **New +** → **Blueprint** и выберите репозиторий `SmartStudent`.
3. Нажмите **Apply** — Render автоматически создаст базу PostgreSQL и запустит сервер с вашим сайтом по постоянной `https://`-ссылке.

