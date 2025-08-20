# pg-shop.cognitivebeam.com
# upload pg_shop nginx conf to etc/nginx/sites-available
sudo ln -s /etc/nginx/sites-available/pg_shop /etc/nginx/sites-enabled/
nginx -t
nginx -s reload

# upload project to /var/www/pg/pg_shop
# Install Certbot
```
sudo certbot --nginx -d pg_shop.cognitivebeam.com
sudo certbot renew --dry-run
sudo certbot delete --cert-name pg_shop.cognitivebeam.com/ // to delete the certificate
```
