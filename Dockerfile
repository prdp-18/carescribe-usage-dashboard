# ---- Stage 1: Build app with Node ----
    FROM node:18-alpine AS builder

    WORKDIR /app
    COPY package.json package-lock.json ./
    
    RUN npm ci
    
    COPY . .
    RUN npm run build
    
    
    # ---- Stage 2: Nginx Production Image ----
    FROM nginx:alpine
    
    # Remove default Nginx static content
    RUN rm -rf /usr/share/nginx/html/*
    
    # Copy built app to Nginx public directory
    COPY --from=builder /app/dist /usr/share/nginx/html
    
    # Expose port 80 for web traffic
    EXPOSE 80
    
    CMD ["nginx", "-g", "daemon off;"]
    