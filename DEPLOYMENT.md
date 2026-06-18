# Deployment

## Docker (Recommended)

The included `Dockerfile` uses Next.js standalone output for minimal image size.

```bash
# Build
docker build -t goodvibez-frontend:latest .

# Run
docker run -d \
  -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=https://api.goodvibez.app \
  goodvibez-frontend:latest
```

### Build Args

Set at build time for client-side env vars:

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://api.goodvibez.app \
  -t goodvibez-frontend:latest .
```

## Kubernetes

Example deployment manifest:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: goodvibez-frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: goodvibez-frontend
  template:
    metadata:
      labels:
        app: goodvibez-frontend
    spec:
      containers:
        - name: frontend
          image: goodvibez-frontend:latest
          ports:
            - containerPort: 3000
          env:
            - name: NEXT_PUBLIC_API_URL
              value: "https://api.goodvibez.app"
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              cpu: 500m
              memory: 512Mi
---
apiVersion: v1
kind: Service
metadata:
  name: goodvibez-frontend
spec:
  selector:
    app: goodvibez-frontend
  ports:
    - port: 80
      targetPort: 3000
```

## DNS / Subdomain Routing

Configure wildcard DNS and ingress:

| Host | Target |
|------|--------|
| `*.goodvibez.app` | Frontend service (org tenants) |
| `admin.goodvibez.app` | Frontend service (platform admin) |
| `api.goodvibez.app` | Backend service |

### Ingress (nginx example)

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: goodvibez-frontend
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  tls:
    - hosts:
        - "*.goodvibez.app"
        - admin.goodvibez.app
      secretName: goodvibez-tls
  rules:
    - host: "*.goodvibez.app"
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: goodvibez-frontend
                port:
                  number: 80
    - host: admin.goodvibez.app
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: goodvibez-frontend
                port:
                  number: 80
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes (prod) | Backend API URL |
| `NEXT_PUBLIC_ORG_SLUG` | No | Local dev org slug override |
| `PORT` | No | Server port (default 3000) |

> **Note:** `NEXT_PUBLIC_*` vars are baked in at build time. Rebuild the image when changing them.

## Health Check

The Next.js server responds on `/` (redirects to `/dashboard`). Use for liveness:

```yaml
livenessProbe:
  httpGet:
    path: /
    port: 3000
  initialDelaySeconds: 10
  periodSeconds: 30
```

## CI/CD

Suggested pipeline:

1. `npm ci`
2. `npm run lint`
3. `npm run build`
4. `docker build` + push to registry
5. `kubectl rollout restart deployment/goodvibez-frontend`

## Local Development with Backend

```bash
# Terminal 1 — backend (goodvibez-backend)
docker-compose up api

# Terminal 2 — frontend
cd goodvibez-frontend
npm install
npm run dev
```

Frontend calls `http://localhost:8000` by default. Mock data is used automatically if the backend is down.
