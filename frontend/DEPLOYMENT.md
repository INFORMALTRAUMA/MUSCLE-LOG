# TrackEase Frontend Deployment Guide

This guide covers how to deploy your TrackEase frontend to various hosting platforms while ensuring proper routing and API connectivity.

## Backend Configuration

Your backend is running on: `https://backend-trackease.onrender.com`

## Deployment Options

### 1. Vercel (Recommended)

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Deploy:
   ```bash
   cd frontend
   vercel
   ```

3. The `vercel.json` file is already configured for SPA routing.

### 2. Netlify

1. Connect your repository to Netlify
2. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. The `netlify.toml` file is already configured.

### 3. GitHub Pages

1. Update your repository settings to use GitHub Pages
2. Set source to GitHub Actions
3. The `_redirects` file handles routing.

### 4. Apache Server

1. Upload your `dist` folder to your server
2. The `.htaccess` file handles routing and security headers.

### 5. Express Server (Local/Production)

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build and serve:
   ```bash
   npm run serve
   ```

## Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=https://backend-trackease.onrender.com
NODE_ENV=production
```

## CORS Configuration

The backend should have CORS configured to allow your frontend domain:

```javascript
// Backend CORS configuration
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://your-frontend-domain.com'
  ],
  credentials: true
}));
```

## Troubleshooting

### Page Reload Issues

If page reloads break your app:

1. Ensure your hosting platform supports SPA routing
2. Check that the redirect files are properly configured
3. Verify the build output includes all necessary files

### API Connection Issues

1. Check that the API URL is correct in `src/api/axios.js`
2. Verify CORS settings on your backend
3. Test API endpoints directly

### Build Issues

1. Clear node_modules and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. Clear build cache:
   ```bash
   npm run build -- --force
   ```

## File Structure

```
frontend/
├── public/
│   ├── _redirects          # Netlify redirects
│   ├── 404.html           # GitHub Pages fallback
│   └── .htaccess          # Apache configuration
├── netlify.toml           # Netlify configuration
├── vercel.json            # Vercel configuration
├── server.js              # Express server for local/production
└── vite.config.js         # Vite configuration
```

## Testing

After deployment, test these scenarios:

1. ✅ Direct URL access (e.g., `/dashboard`)
2. ✅ Page refresh on any route
3. ✅ API calls to backend
4. ✅ Authentication flow
5. ✅ Protected routes

## Security Headers

The configuration includes security headers:
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin 