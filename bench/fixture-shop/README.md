# Shop API

A small order API with no dependencies. State lives in memory. Money is in cents.

Run `npm start`, or call `createApp()` and `app.handle({ method, path, query, body, user })` in a test.

| Method | Path | Who | What |
|--------|------|-----|------|
| GET | /products | anyone | List products, `?page=1&limit=10&tag=tools` |
| GET | /products/:sku | anyone | One product |
| POST | /products | admin | Add a product |
| GET | /cart | customer | The caller's cart |
| POST | /cart/items | customer | Add `{ sku, qty }` |
| DELETE | /cart/items/:sku | customer | Remove a line |
| POST | /orders | customer | Check out the cart, optional `{ coupon }` |
| GET | /orders/:id | owner, admin | One order |
| POST | /orders/:id/ship | admin | paid to shipped |
| POST | /orders/:id/deliver | admin | shipped to delivered |
| POST | /orders/:id/cancel | owner, admin | Cancel a paid order |
| GET | /reports/sales | admin | Totals per SKU |
