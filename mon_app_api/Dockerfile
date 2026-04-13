FROM php:8.2-cli

WORKDIR /app

# Installer dépendances système
RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libzip-dev \
    && docker-php-ext-install pdo pdo_mysql zip \
    && rm -rf /var/lib/apt/lists/*

# Installer Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Copier d'abord les manifestes pour profiter du cache Docker
COPY mon_app_api/composer.json mon_app_api/composer.lock ./

# Installer dépendances Laravel
RUN composer install --no-interaction --prefer-dist --no-progress --optimize-autoloader

# Copier le reste du projet
COPY mon_app_api/. .

EXPOSE 10000

CMD php artisan serve --host=0.0.0.0 --port=10000