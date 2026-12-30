# Sanjib Das · AI UGC Portfolio

A static portfolio featuring six AI UGC reels. The site opens with an interactive galaxy and features Christmas side-eye during the scroll reveal.

## Preview locally

Run `node build.mjs`, then `python3 -m http.server 8000 --directory dist` from this directory and open [localhost:8000](http://localhost:8000).

## Update the site

Edit `index.html` for portfolio content, pricing, and contact links. Styles live in `portfolio.css` and interactions live in `js/`. The three featured MP4s are in `videos/`. The other three stream from sanjibdas.eu.cc. The email and WhatsApp buttons open drafts on the visitor’s device.

The build generates static pages from the home page content. Vercel maps /works, /pricing and /sanjib-das to the corresponding HTML files. For local preview, append .html to these three routes. The canonical site is https://sanjibdas.vercel.app/.
