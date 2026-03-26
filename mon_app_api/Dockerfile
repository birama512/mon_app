FROM php:8.2-cli

WORKDIR /app

# Installer dépendances
RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libzip-dev \
    && docker-php-ext-install zip

# Installer composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Copier projet
COPY . .

# Installer dépendances Laravel
RUN composer install

# Générer clé
RUN php artisan key:generate

EXPOSE 10000

CMD php artisan serve --host=0.0.0.0 --port=10000