# upload des-shop nginx conf to etc/nginx/sites-available
sudo ln -s /etc/nginx/sites-available/des-shop.conf /etc/nginx/sites-enabled/
nginx -t
nginx -s reload

# upload project to /var/www/des/des-shop
# Install Certbot
```
sudo certbot --nginx -d des-shop.cognitivebeam.com
sudo certbot renew --dry-run
sudo certbot delete --cert-name des-shop.cognitivebeam.com/ // to delete the certificate
```



# upload voyager-qa-shop-logics-ai nginx conf to etc/nginx/sites-available
sudo ln -s /etc/nginx/sites-available/voyager-qa-shop-logics-ai.conf /etc/nginx/sites-enabled/
nginx -t
nginx -s reload

# upload project to /var/www/des/voyager-qa-shop-logics-ai
# Install Certbot
```
sudo certbot --nginx -d voyager-qa-shop-logics-ai.com
sudo certbot renew --dry-run
sudo certbot delete --cert-name voyager-qa-shop-logics-ai.com/ // to delete the certificate
```




# upload voyager-shop-logics-ai nginx conf to etc/nginx/sites-available
sudo ln -s /etc/nginx/sites-available/voyager-shop-logics-ai.conf /etc/nginx/sites-enabled/
nginx -t
nginx -s reload

# upload project to /var/www/des/voyager-shop-logics-ai
# Install Certbot
```
sudo certbot --nginx -d voyager-shop-logics-ai.com
sudo certbot renew --dry-run
sudo certbot delete --cert-name voyager-shop-logics-ai.com/ // to delete the certificate
```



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
