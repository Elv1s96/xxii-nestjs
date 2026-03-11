## Nest.js server
- Start server: `npm run start:dev`
- Static folder: `/public`
- Logger:## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository integrated with [Metarhia](https://github.com/metarhia) technology stack.

## Project Status & Features

### Configuration System
- **Environment Driven**: Uses `.env` files for managing ports, hosts, and secrets.
- **Validation**: Schema-based manual validation to ensure configuration integrity at startup.

### Advanced Logging (Metalog)
- **Unified Logger**: Integrated `metalog` with NestJS to provide structured, file-persisted, and console logs.

### Real-time RPC (Metacom)
- **In Process**

### Global Storage & Command Pattern
- **Centralized Data**: `StorageService` for managing application state.
- **Decoupled Logic**: Implementation of the Command Pattern for data operations (Get/Set/Update).

### Session & Lifecycle Management
- **Sessions**: Integrated `express-session` for stateful client interactions.
- **Graceful Shutdown**: Robust handling of process signals (SIGTERM, SIGINT) to close server connections and clean up resources properly.

### Static Files
- **Serving**: Automatic serving of static assets from the `/public` directory.

---

## Project setup
 (for production)

- Let's Encrypt is a free certificate authority: https://letsencrypt.org/
- Use Certbot (free tool for automatically using Let’s Encrypt certificates on
  manually-administrated websites to enable HTTPS): https://certbot.eff.org/

```
dnf -y install certbot
certbot certonly --standalone -d www.xxii.chat -d xxii.chat -m timur@metarhia.com --agree-tos --no-eff-email
yes | cp /etc/letsencrypt/live/xxii.chat/fullchain.pem ~/xxii.chat/application/cert/cert.pem
yes | cp /etc/letsencrypt/live/xxii.chat/privkey.pem ~/xxii.chat/application/cert/key.pem
```
## Self-signed (for testing)
- Run `npm run ssl:generate`
