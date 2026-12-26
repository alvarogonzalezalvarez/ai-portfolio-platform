---
title: "Github Pages, Cloudflare and Google Domains: Epic Win"
description: "Combine Github Pages, Cloudflare and Google Domains in a perfect way: SSL, Caching, Naked Custom Domains and Email Forwarding for free!"
published: "2016-01-21T18:13:05Z"
tags: ["web-technologies", "cloudflare", "cdn", "github-pages"]
image:
  src: "/blog/img/github-pages-cloudflare-google-domains.png"
  width: 720
  height: 400
---

As you probably already know, you can create your own website using a **Github Repository**. The only thing you need is a new repository named ***username*.github.io**, where *username* is your username on Github. Once created, as soon as you push your html files to the repository, your site will be up and running; you can check it out by typing in your browser `http://yourusername.github.io`. Easy, right?

Now that we have our site online, there are two things you should know about **Github Pages**:

1. It doesn’t support `SSL`.
2. If you want to configure an **apex** or a **naked** domain as a `Custom Domain`, you will lose the benefits of Github’s CDN.

But don’t worry, we are going to solve these two points and gain even more features by combining **Github Pages** with **Cloudflare**.

<h2 id="cloudflare-first-steps">1 - Cloudflare: First Steps</h2>

Firstly, you need to have a domain name purchased. In this guide we will be using **Google Domains**, as it’s incredibly easy to combine with **Cloudflare** and **Github Pages**. Let’s begin:

1. Create a [Cloudflare’s free acount](https://www.cloudflare.com/a/sign-up).
2. When asked, enter your site URL. Cloudflare will assign to you two DNS name servers that you will have to configure in your Google Domains account.

<h2 id="google-domains-dns-setup">2 - Google Domains: DNS Setup</h2>

Log into your **Google Domains** account and follow the steps below:

1. If you want to, you can go to `Configure email` and configure an `Alias Email Address`.
2. Go to `Configure DNS` and select `Use custom name servers`. Now, enter the two DNS name servers that Cloudflare assigned to your site previously.
3. Copy or take a screenshot of your data below `Email forward`. In the next step, we will configure these entries on our Cloudflare account.

<img src="/blog/img/google-domains-email-forwarding-dns.png" alt="Google Domains Email Forwarding" width="573" height="233" loading="lazy">

<h2 id="cloudflare-improving-your-website">3 - Cloudflare: Improving your Website</h2>

<h3 id="naked-domain">3.1 - Configuring a Naked Domain</h3>

Log into your **Cloudflare** account and go to `DNS`. We will add two `DNS Records` in order to configure a **Naked Domain** (http://example.com) for our **Github Page** as follows (replace ‘alvarogonzalezalvarez.com’ with ‘yourdomainname.com’ and ‘alvarogonzalezalvarez.github.io’ with ‘*yourgithubusername*.github.io’):

<img src="/blog/img/naked-domain-cloudflare-github-pages.png" alt="Naked Domain on Cloudflare for Github Pages" width="980" height="151" loading="lazy">

<h3 id="email-forwarding">3.2 - Configuring Email Forwarding</h3>

Now we are going to add the entries that we copied before from our **Google Domains** account (again, don’t forget to replace ‘alvarogonzalezalvarez.com’ with ‘yourdomainname.com’):

<img src="/blog/img/email-forwarding-google-domains-cloudflare.png" alt="Email Forwarding for Google Domains in Cloudflare" width="978" height="273" loading="lazy">

Note that these last DNS settings could take several hours to propagate.

<h3 id="forcing-ssl">3.3 - Forcing SSL</h3>

As we stated before, **Github Pages** doesn’t support https, but don’t panic; on **Cloudflare**, go to `Page Rules` and create a rule as follows (yes, I know you’ve already got it, but just in case, don’t forget to replace ‘alvarogonzalezalvarez.com’ with ‘yourdomainname.com’ :D):

<img src="/blog/img/ssl-https-github-pages-cloudflare.png" alt="SSL and https for Github Pages using Cloudflare" width="650" height="47" loading="lazy">

<h3 id="other-improvements">3.4 - Other Improvements: Caching, Minification, IPv6 Compatibility…</h3>

There are also other features that you can enable with your Cloudflare’s free account:

1. Caching: Inside `Page Rules`, you can create a rule to cache everything and speed up your website.
2. Inside `Speed`, I would recommend to activate **JavaScript**, **CSS** and **HTML** **Minification**.
3. Go to `Network` and enable **IPv6 Compatibility**.

Feel free to explore and find out other useful settings.

<h2 id="cname-file">4 - Github Pages: Creating the CNAME File</h2>

And finally, the last step. Go to your Github repository: ***username*.github.io**, create a file named `CNAME` and add a single line that specifies your naked custom domain (example.com). For example:

```
yourdomainname.com
```

Now, fire up your browser and test `https://yourdomainname.com`!

<h2 id="conclusion">CONCLUSION</h2>

Congratulations. You have just created a website with the following features:

- A solid and free web hosting.
- SSL support.
- Naked Custom Domain with the benefits of Github’s CDN (www.yoursite.com will 301 redirect to https://yoursite.com).
- Email Forwarding.
- Automatic Javascript, CSS and HTML Minification.
- IPv6 Compatibility.
- Full caching.

Enjoy!
