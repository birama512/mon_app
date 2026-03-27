FROM php:8.2-cli

WORKDIR /app

# Installer dépendances système
RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libzip-dev \
    && docker-php-ext-install pdo pdo_mysql zip

# Installer Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Copier le projet
COPY . .

# Installer dépendances Laravel
RUN composer install

EXPOSE 10000

CMD php artisan serve --host=0.0.0.0 --port=10000