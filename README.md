# OBR8 storefront

Headless Shopify storefront. Next.js 15.5 (App Router), React 19, Tailwind CSS, Shopify Storefront API, Shopify hosted checkout.

## Run it now

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no environment variables set, the site shows a **sample catalog** so you can click through every feature. Checkout is off in this mode and search engines are blocked. The sample catalog disappears as soon as Shopify is connected.

Needs Node 18.18 or newer.

## 1. Connect Shopify

### Get the Storefront API token

1. In Shopify admin, open the Shopify App Store, install **Headless** (by Shopify) and create a storefront.
2. Under **Manage API access**, next to **Storefront API**, click **Manage**.
3. Edit the permissions and turn on:
   - `unauthenticated_read_product_listings`
   - `unauthenticated_read_product_inventory` (needed for "Only X left in [size]")
   - `unauthenticated_read_checkouts` and `unauthenticated_write_checkouts` (cart)
   - `unauthenticated_read_content` (menu)
   - `unauthenticated_read_metaobjects` (reviews)
4. Copy the **public** or the **private** access token. The site accepts either. All API calls run on the server, so the private token is the better choice: Shopify then rate-limits each shopper instead of your whole server.
5. Copy `.env.example` to `.env.local` and fill in:

| Variable | Value |
| --- | --- |
| `SHOPIFY_STORE_DOMAIN` | `your-store.myshopify.com` |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | the token from step 4 |
| `SHOPIFY_WEBHOOK_SECRET` | see "Create the webhooks" |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000`, later your live URL |

6. Publish your products and collections to the **Headless** sales channel. Products that are not published there do not appear.
7. Test the connection:

```bash
npm run check:shopify
```

### Set up products

- Name the options **Color** (or Colour) and **Size**.
- For swatches, set a color swatch on each color value in Shopify. Without one, common color names are matched automatically.
- **Images per color:** put the color name in the image's alt text ("Riser Hoodie, Black, back"). Picking a color then shows only that color's images. Without alt text, the variant's image is shown first.
- Turn on **Track quantity** for each variant.

### Add the clothing fields

Go to **Settings > Metafields and metaobjects > Products** and add these definitions. Set the namespace and key exactly as shown, and turn on **Storefront API access** for each one.

| Key | Type | Example |
| --- | --- | --- |
| `custom.fit` | Single line text | `Oversized` (used by the Fit filter) |
| `custom.fit_indicator` | Single line text | `Runs small`, `True to size` or `Runs large` |
| `custom.details` | Multi-line text | one bullet per line |
| `custom.care` | Multi-line text | one bullet per line |
| `custom.size_chart` | JSON, optional | see below |
| `custom.reviews` | Metaobject, list of entries (Review) | see below |

Size charts come from `lib/size-charts.ts` and are chosen by product type. To override one product, use the JSON field:

```json
{ "unit": "cm", "columns": ["Size", "Chest", "Length"], "rows": [["S", "110", "70"], ["M", "116", "72"]] }
```

### Add customer photo reviews

1. Under **Settings > Metafields and metaobjects**, add a metaobject definition called **Review** and turn on **Storefront API access**.
2. Add these fields: `author` (text), `rating` (rating from 1 to 5, or integer), `body` (multi-line text), `date` (date), `size` (text), `photo` (file, images only).
3. Create an entry for each review, then attach the entries to a product through `custom.reviews`.

Products with no reviews do not show the section.

### Set the menu

The top bar uses the Shopify menu with the handle `main-menu` (**Content > Menus**). Links to collections, products, `/pages/about`, `/pages/contact` and `/pages/faq` are used. Other links are ignored. Up to 6 are shown. If there is no menu, the bar shows "Shop all".

## 2. Set up email

The contact form and back-in-stock alerts need two services, because the Storefront API cannot store emails or send them.

1. **Resend** (sends email): create an account at resend.com, verify your domain, and set `RESEND_API_KEY`, `EMAIL_FROM` and `CONTACT_EMAIL`.
2. **Upstash Redis** (stores the waiting list): in your Vercel project, open **Storage** and add Upstash Redis. If the variables it creates have other names, copy the REST URL and token into `KV_REST_API_URL` and `KV_REST_API_TOKEN`.

How back-in-stock works: a shopper leaves an email on a sold-out size. When Shopify reports a stock change, the site checks each waiting variant, emails everyone waiting for one that is available again, and removes them from the list.

With Resend but no Redis, each request is emailed to `CONTACT_EMAIL` and you follow up by hand. With neither, the form tells the shopper it is unavailable.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New > Project** and import it. Next.js is detected automatically.
3. Add all the variables from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the live URL, for example `https://obr8.com`.
4. Deploy. The build reads your catalog, so it stops with an error if the Shopify values are wrong.
5. Add your domain under **Settings > Domains**.

### Keep checkout on a Shopify domain

Checkout runs on your Shopify store's primary domain. If `obr8.com` points to Vercel, it must **not** also be the primary domain in Shopify, or the checkout link opens this site instead. In Shopify, under **Settings > Domains**, make a subdomain such as `shop.obr8.com` primary, or use the `myshopify.com` domain.

### Create the webhooks

Do this after the first deploy.

1. In Shopify admin, open **Settings > Notifications > Webhooks**.
2. Create three webhooks, all in JSON format:

| Event | URL |
| --- | --- |
| Product update | `https://YOUR-PROJECT.vercel.app/api/shopify/webhook` |
| Inventory level update | same |
| Collection update | same |

   Use the `vercel.app` address. Shopify rejects webhook URLs on a domain that is also connected to your store.

3. Copy the signing secret from the Webhooks page into `SHOPIFY_WEBHOOK_SECRET` in Vercel, then redeploy.
4. Change a product's price in Shopify and reload its page. The new price shows on the first or second load.

You can also add **Product creation**, **Product deletion**, **Collection creation** and **Collection deletion** with the same URL. The site handles them too.

Requests without a valid Shopify signature get a 401. Shopify deletes a webhook that keeps failing, so check this page if stock stops updating. Even without webhooks, pages refresh every hour.

## 4. Replace before launch

- [ ] `public/images/`: the six images are generated fabric textures. Replace them with your photography and keep the file names. They are served as they are, so export each as JPEG under about 500 KB.

| File | Used for | Size |
| --- | --- | --- |
| `hero.jpg` | homepage hero, link previews | 2400 x 1500, dark at bottom left |
| `campaign.jpg` | campaign block with black text | 2400 x 1200, light |
| `about-hero.jpg` | About page header | 2400 x 1200, dark |
| `founder.jpg` | founder photo | 1200 x 1500 |
| `editorial-1.jpg`, `editorial-2.jpg` | About page | 1200 x 1500 |

- [ ] `lib/site.ts`: check the shipping, returns and FAQ copy. The 30-day return window is a default, not your policy.
- [ ] `lib/size-charts.ts`: replace the default measurements with your own.
- [ ] `app/about/page.tsx`: the brand story and founder text are drafts.
- [ ] Logo: the wordmark is set in Anton. To use a logo file, replace `{site.name}` in the home link in `components/Header.tsx`, and replace `app/icon.svg`.
- [ ] Place a test order with Shopify's test payment mode.

## How it is built

```
app/
  page.tsx                     Homepage
  collections/[handle]/        Collection page. "all" is the whole catalog
  products/[handle]/           Product page
  about/ contact/ faq/
  api/cart/                    Cart, stored in Shopify, id in an httpOnly cookie
  api/contact/                 Contact form
  api/back-in-stock/           Waiting list signup
  api/shopify/webhook/         Verifies the signature, refreshes the cache, sends restock emails
components/                    UI
lib/
  shopify.ts                   Storefront API client and all data functions
  queries.ts                   GraphQL queries
  cart-store.ts                Cart state (Zustand)
  waitlist.ts, email.ts        Back-in-stock list and email
  site.ts                      Brand copy, policies, low-stock threshold
  size-charts.ts
  demo.ts                      Sample catalog, used only without Shopify
pages/500.tsx                  Shown if a page must be rebuilt while Shopify is down
```

- **Stock field:** the Storefront API calls a variant's stock `quantityAvailable`. `inventoryQuantity` exists only in the Admin API.
- **Low stock:** "Only X left in [size]" shows at 10 or fewer. Change `lowStockThreshold` in `lib/site.ts`.
- **API version:** `2026-04`, set in `lib/shopify.ts` and `scripts/check-shopify.mjs`. Shopify supports each version for about a year, so plan an update.
- **Images:** product images are resized by Shopify's CDN (`lib/image-loader.ts`).
- **Next.js version:** 15.5.31. Next.js 15 gets security releases through January 31, 2027 (https://nextjs.org/support-policy). Move to Next.js 16 before then. The `overrides` entry in `package.json` gives Next a patched PostCSS.
- **Large catalogs:** a collection page loads up to 1,000 products so filters work without a reload.

| Command | Does |
| --- | --- |
| `npm run dev` | local development |
| `npm run build` / `npm start` | production build and server |
| `npm run typecheck` / `npm run lint` | code checks |
| `npm run check:shopify` | tests the Shopify connection |
