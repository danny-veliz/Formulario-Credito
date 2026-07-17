# Imagen oficial de PHP 8.2 con Apache (ya trae curl y openssl, que usa PHPMailer)
FROM php:8.2-apache

# Copiar todo el sitio al directorio web de Apache
COPY . /var/www/html/

# Render asigna el puerto en la variable $PORT. Al arrancar el contenedor,
# ajustamos Apache para que escuche en ese puerto y lo iniciamos.
CMD sed -i "s/80/${PORT}/g" /etc/apache2/ports.conf /etc/apache2/sites-available/000-default.conf && apache2-foreground
