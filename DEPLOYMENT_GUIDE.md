# 🚀 Firebase Deployment Guide

## Prerequisites

✅ Firebase CLI installed (version 14.11.0 detected)  
✅ Firebase project created (gem-assistance-ag)  
✅ Production build created in `dist` folder  

## Deployment Steps

### 1. **Login to Firebase** (One-time setup)
```bash
firebase login
```
This will open your browser to authenticate with your Google account.

### 2. **Build the Production Bundle**
```bash
npx expo export --platform web
```
This creates an optimized production build in the `dist` folder.

**Build Output:**
- Optimized JavaScript bundles
- Compressed assets
- All fonts and icons
- index.html entry point

### 3. **Deploy to Firebase Hosting**
```bash
firebase deploy --only hosting
```

This will:
- Upload all files from `dist` folder
- Configure routing for SPA
- Set up caching headers
- Provide you with a live URL

### 4. **Access Your Live App**
After deployment, you'll receive a URL like:
```
https://gem-assistance-ag.web.app
```
or
```
https://gem-assistance-ag.firebaseapp.com
```

## Quick Deploy Script

For future deployments, run these commands:

```bash
# Build the app
npx expo export --platform web

# Deploy to Firebase
firebase deploy --only hosting
```

Or create a single command in `package.json`:
```json
{
  "scripts": {
    "deploy": "npx expo export --platform web && firebase deploy --only hosting"
  }
}
```

Then simply run:
```bash
npm run deploy
```

## Configuration Files

### `firebase.json`
```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      },
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

**Key Settings:**
- `public: "dist"` - Serves files from the dist folder
- `rewrites` - Enables client-side routing (SPA support)
- `headers` - Sets cache control for assets (1 year)

### `.firebaserc`
```json
{
  "projects": {
    "default": "gem-assistance-ag"
  }
}
```

Links your local project to the Firebase project.

## Features Enabled

✅ **HTTPS**: Automatic SSL certificate  
✅ **CDN**: Global content delivery network  
✅ **Caching**: Optimized asset caching  
✅ **SPA Routing**: Client-side routing support  
✅ **Rollback**: Easy version rollback  
✅ **Custom Domain**: Can add custom domain later  

## Post-Deployment Checklist

After deploying, verify:
- [ ] App loads at the Firebase URL
- [ ] Login functionality works
- [ ] Firebase Authentication connects
- [ ] Firestore data loads correctly
- [ ] All routes work (no 404 errors)
- [ ] Images and icons display
- [ ] Date/Time pickers function
- [ ] Forms submit successfully

## Custom Domain Setup (Optional)

To use your own domain:

1. Go to Firebase Console → Hosting
2. Click "Add custom domain"
3. Enter your domain name
4. Follow DNS configuration steps
5. Wait for SSL certificate provisioning (24-48 hours)

## Monitoring & Analytics

### View Deployment History
```bash
firebase hosting:channel:list
```

### View Usage Stats
Go to: https://console.firebase.google.com/project/gem-assistance-ag/hosting

## Rollback to Previous Version

If something goes wrong:
```bash
firebase hosting:clone SOURCE_SITE_ID:SOURCE_CHANNEL_ID TARGET_SITE_ID:live
```

Or use the Firebase Console to rollback.

## Environment Variables

For production environment variables:
1. Create `.env.production` file
2. Add variables (e.g., API keys)
3. Rebuild before deploying

## Troubleshooting

### Issue: 404 on refresh
**Solution**: Already configured! The `rewrites` rule handles this.

### Issue: Assets not loading
**Solution**: Check that all assets are in the `dist` folder after build.

### Issue: Authentication not working
**Solution**: Add your Firebase Hosting domain to Firebase Auth authorized domains:
- Go to Firebase Console → Authentication → Settings → Authorized domains
- Add your `.web.app` or `.firebaseapp.com` domain

### Issue: Slow initial load
**Solution**: 
- Enable compression in Firebase Hosting (automatic)
- Use code splitting (already done by Expo)
- Optimize images before uploading

## Performance Optimization

The deployment includes:
- **Gzip Compression**: Automatic
- **Brotli Compression**: Automatic
- **HTTP/2**: Enabled
- **Asset Caching**: 1 year for static assets
- **CDN**: Global edge locations

## Security

Firebase Hosting provides:
- **HTTPS**: Automatic SSL/TLS
- **DDoS Protection**: Built-in
- **Security Headers**: Configurable
- **Access Control**: Via Firebase Security Rules

## Cost

Firebase Hosting Free Tier:
- 10 GB storage
- 360 MB/day bandwidth
- Custom domain support

Your app should easily fit within the free tier for development and small-scale production use.

## Next Steps

After deployment:
1. **Test thoroughly** on the live URL
2. **Share with stakeholders** for feedback
3. **Monitor usage** in Firebase Console
4. **Set up custom domain** (optional)
5. **Configure CI/CD** for automatic deployments (optional)

## Continuous Deployment (Advanced)

For automatic deployments on code changes:
1. Set up GitHub Actions or similar CI/CD
2. Add Firebase token: `firebase login:ci`
3. Create deployment workflow
4. Push to trigger automatic deployment

---

**Ready to deploy?** Run:
```bash
firebase deploy --only hosting
```

🎉 Your Gem Assistant app will be live in minutes!
