# MightyByte Backend Challenge – URL Shortener

This repository contains a **backend URL shortener service** (written in TypeScript/Node.js) along with a **WebSocket-based client** for asynchronous delivery and acknowledgement handling.

The project demonstrates:

- Generating shortened URLs with random 5-character codes.
- Delivering results **outside the HTTP response** using WebSockets.
- Ensuring reliability with acknowledgement and retry mechanisms.

---

- **POST /url**

  - Accepts a JSON body with a `url` parameter.
  - Generates a **random 5-character alphanumeric code**.
  - Stores the mapping asynchronously in memory.
  - Sends the shortened URL to the client via **WebSocket** (not HTTP response).
  - Retries delivery until the client acknowledges receipt.

- **GET /:code**

  - Returns the original URL for a given shortened code.
  - Example response:
    ```json
    { "url": "example.com" }
    ```

- **WebSocket Reliability**
  - Client sends an acknowledgement (`ack`) upon receiving the shortened URL.
  - Server retries delivery if no acknowledgement is received.
  - Handles unstable or lost connections gracefully.

---

## ⚙️ Requirements

- Node.js (>= 18.x recommended)
- npm

---

## 🔧 Installation

Clone the repository and install dependencies for both **server** and **client**:

```bash
# Clone repo
git clone <your-repo-url>
cd mightybyte-backend-challenge

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

## Start Server and Client.

Start Server and Client

```bash
# Start Server
cd server
npm run build
npm start

# Start Client
cd client
npm start
```
