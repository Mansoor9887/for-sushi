# Alert sender

Rings the other phone when one of us taps "I miss you". It runs on Cloudflare's free plan.

[Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/mansoor9887/for-sushi/tree/main/relay)

After deploying, put the worker's address, sealed with the page key, in `RELAY` in `us/alerts.js`.
