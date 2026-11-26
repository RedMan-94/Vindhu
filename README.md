# Vindhu Telugu Kitchen

A responsive restaurant storefront for Andhra thalis and biryani. It includes menu filters, a cart, quantity controls, and a delivery/pickup checkout demo.

## Run locally

Open `index.html` in a browser, or serve this folder with:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

The checkout is front-end only: it generates a local confirmation but does not transmit orders or process payments. Connect an order API and payment provider before using it for live orders.