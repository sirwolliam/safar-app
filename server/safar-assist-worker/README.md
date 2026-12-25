# Safar Assist Worker

A small program that runs on Cloudflare and sits between the Safar app and Claude. It keeps the Anthropic API key out of the app. The app sends it pasted booking text, and it sends back the trip details.

You don't need to have deployed anything before. Everything in steps 1 to 8 happens in a web browser, apart from one test command.

> Cloudflare changes its dashboard now and then. If a button has a slightly different name, look for the closest match.

## Before you start

You will end up with two secret values. Keep both in a password manager. **Never put either one in a file in this project, a chat or an email.**

| Name | What it is |
|---|---|
| `ANTHROPIC_API_KEY` | Lets the Worker use Claude, billed to you |
| `SAFAR_APP_KEY` | A password you make up, which the app sends to the Worker |

## 1. Get the Anthropic key and set a spend limit

1. Sign in at <https://platform.claude.com>. This account is separate from a claude.ai account.
2. Add some credit under **Billing**.
3. Open **Spend limits** and set a monthly limit you would be comfortable losing. **Don't skip this.** It is the real protection for your money (see "What the app key can't do").
4. Open **API keys** and create a key named `safar-assist`. Copy it straight into your password manager, because it is shown only once.

## 2. Make the app key

On a Mac, open the **Terminal** app, paste this and press Return:

```
openssl rand -hex 32
```

It prints 64 random letters and numbers. That is your `SAFAR_APP_KEY`. Save it in your password manager.

No Terminal? Use your password manager's generator: 64 characters, letters and numbers only.

## 3. Create a Cloudflare account

Sign up at <https://dash.cloudflare.com/sign-up> and confirm your email. The free plan is enough, and you don't need a domain name.

## 4. Create the Worker

1. In the Cloudflare dashboard, open **Workers & Pages**.
2. Select **Create application**, then the option to create a Worker (it may be called **Create Worker** or **Hello World**). Don't connect a Git repository.
3. Name it `safar-assist` and select **Deploy**. This puts a small sample program online.
4. Select **Edit code**.
5. Click in the code, select all of it and delete it.
6. Open `src/index.js` from this folder, copy **everything** in it, and paste it in.
7. Select **Deploy**.

### Where the Worker's URL appears

It is on the Worker's overview page and ends in `workers.dev`, for example:

```
https://safar-assist.your-name.workers.dev
```

**Write this down. The next step of the Safar Assist work needs it.** The app will use this address with `/extract` on the end.

## 5. Create the storage for the daily limit

Each device can read 15 bookings a day. The Worker keeps the count in Cloudflare's "KV" storage.

**Create it:**

1. In the dashboard, open **Workers KV** (it may be under **Storage & Databases**).
2. Select **Create instance**.
3. Name it `safar-assist-rate-limit` and select **Create**.

**Connect it to the Worker:**

1. Go to **Workers & Pages** and select `safar-assist`.
2. Open the **Bindings** tab and select **Add binding**.
3. Choose **KV namespace**, then **Add binding**.
4. For **Variable name**, type exactly `RATE_LIMIT` (capitals, with an underscore).
5. Choose `safar-assist-rate-limit` from the list.
6. Select **Add binding**.

## 6. Add the two secrets

1. Go to **Workers & Pages** and select `safar-assist`, then **Settings**.
2. Under **Variables and Secrets**, select **Add**.
3. For the type, choose **Secret**, not Text. Text values stay readable in the dashboard.
4. For **Variable name**, type exactly `ANTHROPIC_API_KEY`. For **Value**, paste the Anthropic key.
5. Select **Add variable** and do the same for `SAFAR_APP_KEY`, pasting the value from step 2.
6. Select **Deploy**.

## 7. Test it

In Terminal, paste the command below after changing two things: `YOUR-WORKER-URL`, and `YOUR-APP-KEY` (the `SAFAR_APP_KEY` value). Each run costs a small amount, usually a cent or two at most.

```
curl -i -X POST "https://YOUR-WORKER-URL/extract" -H "content-type: application/json" -H "x-safar-app-key: YOUR-APP-KEY" -H "x-safar-device-id: test-device-1" -d '{"text":"Saudia flight SV124 from London Heathrow to Jeddah on 12 March 2027 at 14:35. Booking reference ABC123. Hotel: Example Hotel Makkah, check in 13 March 2027, check out 20 March 2027."}'
```

A healthy answer starts with `HTTP/2 200` and ends with something like this, on one line:

```
{"ok":true,"data":{"departure":{"date":"2027-03-12","flight":"SV124","from":"London Heathrow","time":"14:35"},"return":{"date":null,"flight":null,"time":null},"hotel":{"name":"Example Hotel Makkah", ...
```

`null` means the text didn't mention that detail.

**If you get something else:**

| What you see | What to do |
|---|---|
| `401` and nothing else | The app key in the command doesn't match `SAFAR_APP_KEY`. Check for a missing character or a space, and that you selected **Deploy** in step 6 |
| `404` | `/extract` is missing from the end of the address |
| `405` | The `-X POST` part is missing. You also get this by opening the address in a browser, which is normal |
| `"error":"not_configured"` | The storage from step 5 isn't connected as `RATE_LIMIT`, or the Anthropic key is missing, wrong or out of credit. Check the logs (below) |
| `"error":"busy"` | Claude is overloaded, or you reached a usage or spend limit. Try again in a few minutes |
| `"error":"rate_limited"` | `test-device-1` has used its 15 for today. Use another name, or clear it (below) |

## 8. Turn off automatic request logs

The Worker never logs booking text or trip details, only short codes such as `{"code":"ok","status":200}`. Cloudflare also makes its own entry for each request. It doesn't include the booking text, but it does include request headers, such as the device ID.

To switch that off, open the Worker's **Settings**, find **Observability**, and turn off **invocation logs** if it is offered. You can leave the other logs on.

To read the codes, open the Worker's **Logs** or **Observability** tab. For `not_configured`, the `status` helps: `0` means a missing setting, `401` a wrong Anthropic key, `402` a billing problem. Any other number means the request itself needs fixing, so ask a developer.

## If a real user is blocked by mistake

The count resets at midnight UTC. To check or clear it sooner:

1. Open **Workers KV**, select `safar-assist-rate-limit`, then the **KV Pairs** tab.
2. Find the entry for that device and day. The names look like this:

   ```
   count:THE-DEVICE-ID:2027-03-12
   ```

3. The value is how many requests that device has made that day. `15` means it is blocked.
4. To clear it, delete the entry, or change its value to `0`. It can take a minute or so to have an effect.

Requests with no device ID all share one entry, `count:no-device:DATE`, so together they get 15 a day. Until the app starts sending device IDs, that includes every request from the app.

Entries delete themselves after two days. They hold only a device ID, a date and a number.

The free plan allows 1,000 of these counts to be saved per day across all users. Past that, bookings are still read but the daily limit stops working until midnight UTC, so consider the paid plan if Safar gets that busy.

## What the app key can't do

**`SAFAR_APP_KEY` is not a strong lock.** It ships inside the app, and a determined person can take an app apart and find it. They could then send booking text to your Worker, and could get around the daily limit by making up device IDs.

They could **not** get your Anthropic key or choose the model, the instructions or the length of the answer.

So the **spend limit from step 1 is the real backstop**. If your bill ever looks wrong, change `SAFAR_APP_KEY` in Cloudflare. That stops all use at once, including the real app, until you release an app update with the new key.

## What you can truthfully tell users about their text

- Safar doesn't store or log the pasted text or the trip details on its server.
- The text **is** sent to Anthropic to be read. Under its standard terms, Anthropic deletes API text within 30 days, with some exceptions such as legal or misuse reasons.

So don't tell users simply that their text "is not stored". "Safar doesn't store it" is accurate. Anthropic's policy: <https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data>

## Updating the Worker later

Open the Worker, select **Edit code**, replace everything with the new `src/index.js`, and select **Deploy**. The secrets and storage stay as they are.

## Optional: deploy from the command line

You can ignore this section. It needs Node.js. From this folder:

```
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put SAFAR_APP_KEY
npx wrangler deploy
```

If you already created the KV namespace in step 5, first add its ID to `wrangler.toml` where the comment shows. Otherwise Wrangler makes a second, empty one. The ID is not a secret.
