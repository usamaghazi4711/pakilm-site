# PakIlm website

Static site for https://pakilm.qawexsolutions.com, a Qawex Solutions product.

* `site/` is the web root (HTML, CSS, JS, fonts)
* `nginx.conf` is the nginx config used inside the container
* `compose.yml` runs one nginx container behind Traefik on the VPS

Update the live site after a push: `cd /docker/pakilm && git pull`

Contact details for the forms live in `site/assets/js/config.js`.
