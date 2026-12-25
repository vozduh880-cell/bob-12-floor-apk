# Боб: 12 этаж — Android APK проект

Это готовый офлайн Android-проект (WebView + полноэкранный портретный режим + автосохранение + звук), который собирается в настоящий установочный `.apk`.

## Способ 1 — Собрать APK без установки программ (GitHub Actions, ~2 мин)
1. Создай новый бесплатный репозиторий на https://github.com
2. Загрузи в него ВСЕ файлы из этой папки (включая скрытую папку `.github/workflows/build-apk.yml`).
3. Открой вкладку **Actions** → выбери **Build Android APK** → нажми **Run workflow** (или просто подожди — после push сборка запустится сама).
4. Когда загорится зелёная галочка, скачай архив **Bob-12-Floor-APK** — внутри готовый `app-debug.apk`!
5. Перекинь `app-debug.apk` на Android-телефон и установи.

## Способ 2 — Через Android Studio на ПК
1. Установи Android Studio.
2. Открой эту папку как проект (`Open`).
3. Нажми **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Готовый APK появится в `app/build/outputs/apk/debug/app-debug.apk`.
