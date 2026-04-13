FROM php:8.2-cli

RUN apt-get update && apt-get install -y \
	git \
	curl \
	unzip \
	libpng-dev \
	libonig-dev \
	libxml2-dev \
	&& docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd \
	&& rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

COPY . .

RUN composer install --no-dev --optimize-autoloader --no-interaction

EXPOSE 8080

CMD ["sh", "-c", "if [ \"${RUN_MIGRATIONS:-false}\" = \"true\" ]; then php artisan migrate --force; fi; php artisan serve --host=0.0.0.0 --port=${PORT:-8080}"]
