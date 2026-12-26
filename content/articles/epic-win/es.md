---
title: "Github Pages, Cloudflare y Google Domains: Epic Win"
description: "Combina Github Pages, Cloudflare y Google Domains de forma perfecta: SSL, caché, dominios personalizados sin subdominio y reenvío de email, ¡gratis!"
published: "2016-01-21T18:13:05Z"
tags: ["web-technologies", "cloudflare", "cdn", "github-pages"]
image:
  src: "/blog/img/github-pages-cloudflare-google-domains.png"
  width: 720
  height: 400
---

Como probablemente ya sepas, puedes crear tu propia web usando un **repositorio de Github**. Lo único que necesitas es un repositorio nuevo llamado ***username*.github.io**, donde *username* es tu nombre de usuario en Github. Una vez creado, en cuanto subas tus ficheros html al repositorio, tu sitio estará en marcha; puedes comprobarlo escribiendo en tu navegador `http://yourusername.github.io`. Fácil, ¿verdad?

Ahora que ya tenemos nuestro sitio online, hay dos cosas que deberías saber sobre **Github Pages**:

1. No soporta `SSL`.
2. Si quieres configurar un dominio **apex** o **naked** (sin subdominio) como `Custom Domain`, perderás las ventajas de la CDN de Github.

Pero no te preocupes, vamos a resolver estos dos puntos y a ganar aún más funcionalidades combinando **Github Pages** con **Cloudflare**.

<h2 id="cloudflare-primeros-pasos">1 - Cloudflare: primeros pasos</h2>

En primer lugar, necesitas haber comprado un nombre de dominio. En esta guía usaremos **Google Domains**, ya que es increíblemente fácil de combinar con **Cloudflare** y **Github Pages**. Empecemos:

1. Crea una [cuenta gratuita de Cloudflare](https://www.cloudflare.com/a/sign-up).
2. Cuando se te pida, introduce la URL de tu sitio. Cloudflare te asignará dos servidores de nombres DNS que tendrás que configurar en tu cuenta de Google Domains.

<h2 id="google-domains-configuracion-dns">2 - Google Domains: configuración DNS</h2>

Entra en tu cuenta de **Google Domains** y sigue estos pasos:

1. Si quieres, puedes ir a `Configure email` y configurar un `Alias Email Address`.
2. Ve a `Configure DNS` y selecciona `Use custom name servers`. Ahora, introduce los dos servidores de nombres DNS que Cloudflare asignó antes a tu sitio.
3. Copia o haz una captura de pantalla de tus datos bajo `Email forward`. En el siguiente paso configuraremos estas entradas en nuestra cuenta de Cloudflare.

<img src="/blog/img/google-domains-email-forwarding-dns.png" alt="Reenvío de email en Google Domains" width="573" height="233" loading="lazy">

<h2 id="cloudflare-mejorar-tu-sitio">3 - Cloudflare: mejorando tu sitio web</h2>

<h3 id="dominio-sin-subdominio">3.1 - Configurar un dominio sin subdominio</h3>

Entra en tu cuenta de **Cloudflare** y ve a `DNS`. Añadiremos dos `DNS Records` para configurar un **dominio sin subdominio** (http://example.com) para nuestra **Github Page** de la siguiente manera (sustituye ‘alvarogonzalezalvarez.com’ por ‘yourdomainname.com’ y ‘alvarogonzalezalvarez.github.io’ por ‘*yourgithubusername*.github.io’):

<img src="/blog/img/naked-domain-cloudflare-github-pages.png" alt="Dominio sin subdominio en Cloudflare para Github Pages" width="980" height="151" loading="lazy">

<h3 id="reenvio-de-email">3.2 - Configurar el reenvío de email</h3>

Ahora vamos a añadir las entradas que copiamos antes de nuestra cuenta de **Google Domains** (de nuevo, no olvides sustituir ‘alvarogonzalezalvarez.com’ por ‘yourdomainname.com’):

<img src="/blog/img/email-forwarding-google-domains-cloudflare.png" alt="Reenvío de email de Google Domains en Cloudflare" width="978" height="273" loading="lazy">

Ten en cuenta que estos últimos ajustes DNS pueden tardar varias horas en propagarse.

<h3 id="forzar-ssl">3.3 - Forzar SSL</h3>

Como dijimos antes, **Github Pages** no soporta https, pero que no cunda el pánico; en **Cloudflare**, ve a `Page Rules` y crea una regla como la siguiente (sí, ya sé que ya lo tienes claro, pero por si acaso, no olvides sustituir ‘alvarogonzalezalvarez.com’ por ‘yourdomainname.com’ :D):

<img src="/blog/img/ssl-https-github-pages-cloudflare.png" alt="SSL y https para Github Pages con Cloudflare" width="650" height="47" loading="lazy">

<h3 id="otras-mejoras">3.4 - Otras mejoras: caché, minificación, compatibilidad con IPv6…</h3>

Hay también otras funcionalidades que puedes activar con tu cuenta gratuita de Cloudflare:

1. Caché: dentro de `Page Rules`, puedes crear una regla para cachearlo todo y acelerar tu sitio web.
2. Dentro de `Speed`, recomendaría activar la **minificación** de **JavaScript**, **CSS** y **HTML**.
3. Ve a `Network` y activa **IPv6 Compatibility**.

Anímate a explorar y a descubrir otros ajustes útiles.

<h2 id="fichero-cname">4 - Github Pages: crear el fichero CNAME</h2>

Y por fin, el último paso. Ve a tu repositorio de Github: ***username*.github.io**, crea un fichero llamado `CNAME` y añade una única línea con tu dominio personalizado sin subdominio (example.com). Por ejemplo:

```
yourdomainname.com
```

Ahora, ¡abre tu navegador y prueba `https://yourdomainname.com`!

<h2 id="conclusion">CONCLUSIÓN</h2>

Enhorabuena. Acabas de crear un sitio web con las siguientes características:

- Un alojamiento web sólido y gratuito.
- Soporte SSL.
- Dominio personalizado sin subdominio con las ventajas de la CDN de Github (www.yoursite.com redirigirá con un 301 a https://yoursite.com).
- Reenvío de email.
- Minificación automática de Javascript, CSS y HTML.
- Compatibilidad con IPv6.
- Caché completa.

¡Que lo disfrutes!
