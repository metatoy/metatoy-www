# Private demo pages (not for search engines)

Encrypted pages served by `app/demo/[slug]/route.js` behind an HTTP Basic auth prompt. Do not index, do not link.
Each file is AES-256-GCM ciphertext; the key comes from the page's password via scrypt. Passwords live only in the
founder's macOS Keychain (service `metatoy-demo-<slug>`), never in this repo or in Coolify.
