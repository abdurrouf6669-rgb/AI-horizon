# AI Horizon 2026 - Deployment Guide

Complete step-by-step guide for deploying AI Horizon 2026 to production on Cloudflare Pages.

## 📋 Prerequisites

Before deploying, ensure you have:

1. **Cloudflare Account** (free tier works)
   - Sign up at: https://dash.cloudflare.com/sign-up

2. **Cloudflare API Token**
   - Create at: https://dash.cloudflare.com/profile/api-tokens
   - Required permissions: "Edit Cloudflare Workers"

3. **Wrangler CLI** (already installed in project)
   ```bash
   npx wrangler --version
   # Should show: 4.50.0 or higher
   ```

4. **Git Repository** (optional but recommended)
   - For version control and CI/CD integration

## 🔐 Step 1: Setup Cloudflare Authentication

### Option A: Using `setup_cloudflare_api_key` Tool (Recommended)

```bash
# This tool will configure CLOUDFLARE_API_TOKEN automatically
# Follow the prompts to enter your API token
setup_cloudflare_api_key
```

### Option B: Manual Setup

```bash
# Set environment variable
export CLOUDFLARE_API_TOKEN="your-api-token-here"

# Or add to ~/.bashrc for persistence
echo 'export CLOUDFLARE_API_TOKEN="your-api-token-here"' >> ~/.bashrc
source ~/.bashrc

# Verify authentication
npx wrangler whoami
```

## 🗄️ Step 2: Create Production Database

```bash
# Create D1 database in Cloudflare account
npx wrangler d1 create ai-horizon-db

# Output will look like:
# ✅ Successfully created DB 'ai-horizon-db'!
# database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**IMPORTANT:** Copy the `database_id` from the output!

## 📝 Step 3: Update Configuration

Edit `wrangler.jsonc` and replace the `database_id`:

```jsonc
{
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "ai-horizon-db",
      "database_id": "paste-your-database-id-here"  // ← Update this line
    }
  ]
}
```

## 🔄 Step 4: Apply Database Migrations

```bash
# Apply schema to production database
npm run db:migrate:prod

# Or manually:
npx wrangler d1 migrations apply ai-horizon-db

# Verify migration success
npx wrangler d1 execute ai-horizon-db --command="SELECT name FROM sqlite_master WHERE type='table';"
```

Expected output: Should show 7 tables (subscribers, posts, predictions, contacts, events, news_feed)

## 🌱 Step 5: Seed Production Database (Optional)

```bash
# Option A: Seed with test data from seed.sql
npx wrangler d1 execute ai-horizon-db --file=./seed.sql

# Option B: Custom SQL commands
npx wrangler d1 execute ai-horizon-db --command="INSERT INTO posts (title, slug, content, excerpt, category) VALUES ('Welcome Post', 'welcome', 'Content here...', 'Excerpt', 'General');"
```

**Note:** For production, you may want to create real content instead of using seed data.

## 🏗️ Step 6: Build the Application

```bash
# Clean previous builds
rm -rf dist/

# Build for production
npm run build

# Verify build output
ls -lh dist/
# Should show: _worker.js (~108KB) and other assets
```

## 📦 Step 7: Create Cloudflare Pages Project

```bash
# Create project (first-time only)
npx wrangler pages project create ai-horizon-2026 \
  --production-branch main \
  --compatibility-date 2024-01-01

# Alternative project names if 'ai-horizon-2026' is taken:
# - ai-horizon-2026-v2
# - ai-horizon-app
# - your-custom-name
```

**Store the project name** in `meta_info`:
```bash
# This ensures consistent deployments
meta_info(action="write", key="cloudflare_project_name", value="ai-horizon-2026")
```

## 🚀 Step 8: Deploy to Production

```bash
# Deploy to Cloudflare Pages
npm run deploy:prod

# Or manually:
npx wrangler pages deploy dist --project-name ai-horizon-2026

# Deployment takes ~30-60 seconds
```

**Expected Output:**
```
✨ Success! Uploaded 1 files (2 already uploaded) (0.52 sec)

✨ Deployment complete! Take a peek over at https://random-id.ai-horizon-2026.pages.dev
```

## 🌐 Step 9: Access Your Deployed Site

You'll receive TWO URLs:

1. **Production URL** (main branch):
   ```
   https://random-id.ai-horizon-2026.pages.dev
   ```

2. **Branch URL** (for preview deployments):
   ```
   https://main.ai-horizon-2026.pages.dev
   ```

Test all pages:
- Homepage: `https://your-url.pages.dev/`
- Trends Hub: `https://your-url.pages.dev/trends`
- Agentic AI: `https://your-url.pages.dev/trends/agentic-ai`
- Resources: `https://your-url.pages.dev/resources`
- Community: `https://your-url.pages.dev/community`
- Blog: `https://your-url.pages.dev/blog`
- About: `https://your-url.pages.dev/about`
- Contact: `https://your-url.pages.dev/contact`

## 🔐 Step 10: Set Environment Variables (If Needed)

For future integrations (OpenAI API, email services, etc.):

```bash
# Add secrets to production
npx wrangler pages secret put OPENAI_API_KEY --project-name ai-horizon-2026
# Enter your API key when prompted

# List all secrets
npx wrangler pages secret list --project-name ai-horizon-2026

# Remove a secret
npx wrangler pages secret delete OPENAI_API_KEY --project-name ai-horizon-2026
```

## 🌍 Step 11: Custom Domain (Optional)

### Add Custom Domain in Cloudflare Dashboard

1. Go to: https://dash.cloudflare.com/
2. Navigate to: **Pages** → **ai-horizon-2026** → **Custom domains**
3. Click **Set up a custom domain**
4. Enter your domain: `aihorizon2026.com`
5. Follow DNS setup instructions

### Or via CLI:

```bash
npx wrangler pages domain add aihorizon2026.com --project-name ai-horizon-2026

# Verify domain
npx wrangler pages domain list --project-name ai-horizon-2026
```

**DNS Setup:**
Add CNAME record:
```
Type: CNAME
Name: @ (or www)
Target: ai-horizon-2026.pages.dev
Proxy: ✅ Enabled
```

## 📊 Step 12: Verify Deployment

### Test All Functionality

```bash
# Test homepage
curl -I https://your-url.pages.dev

# Test API endpoint
curl -X POST https://your-url.pages.dev/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","role":"developer"}'

# Expected response: {"success":true,"message":"Subscribed successfully"}
```

### Check Database Connectivity

```bash
# Query production database
npx wrangler d1 execute ai-horizon-db \
  --command="SELECT COUNT(*) as total FROM subscribers;"

# Should return count of subscribers
```

### Monitor Logs

```bash
# View real-time logs
npx wrangler pages deployment tail --project-name ai-horizon-2026

# Or check logs in dashboard:
# https://dash.cloudflare.com/ → Pages → ai-horizon-2026 → Functions → Logs
```

## 🔄 Step 13: Continuous Deployment

### Option A: GitHub Actions (Recommended)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Cloudflare Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Build
        run: npm run build
      
      - name: Deploy
        uses: cloudflare/pages-action@v1
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          projectName: ai-horizon-2026
          directory: dist
```

**Setup Secrets:**
1. Go to GitHub repo → Settings → Secrets → Actions
2. Add: `CLOUDFLARE_API_TOKEN` (your API token)
3. Add: `CLOUDFLARE_ACCOUNT_ID` (from Cloudflare dashboard)

### Option B: Wrangler CLI

```bash
# Deploy on every commit
git add .
git commit -m "Update content"
npm run deploy:prod
```

## 🐛 Troubleshooting

### Issue 1: "Unauthorized" Error

**Solution:**
```bash
# Re-authenticate
npx wrangler login

# Or set API token
export CLOUDFLARE_API_TOKEN="your-token"
```

### Issue 2: Database Not Found

**Solution:**
```bash
# List all D1 databases
npx wrangler d1 list

# Verify database_id in wrangler.jsonc matches
```

### Issue 3: Build Fails

**Solution:**
```bash
# Clean node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

### Issue 4: 404 on Pages

**Solution:**
- Ensure `dist/` folder contains `_worker.js`
- Check `pages_build_output_dir` in `wrangler.jsonc` is set to `"./dist"`
- Verify build completed successfully

### Issue 5: Database Queries Fail

**Solution:**
```bash
# Re-apply migrations
npm run db:migrate:prod

# Check bindings in wrangler.jsonc
# Ensure "binding": "DB" matches c.env.DB in code
```

## 📈 Performance Optimization

### Enable Caching

Already configured! Cloudflare Pages automatically caches:
- Static assets (CSS, JS, images)
- HTML pages (with smart invalidation)

### Monitor Performance

```bash
# Check bundle size
ls -lh dist/_worker.js

# Should be < 200KB for optimal performance
# Current size: ~108KB ✅
```

### Lighthouse Audit

Run Lighthouse on your deployed URL:
- Performance: Target 90+
- Accessibility: Target 100
- Best Practices: Target 90+
- SEO: Target 90+

## 🔒 Security Checklist

- ✅ HTTPS enabled (automatic with Cloudflare)
- ✅ Environment variables for secrets
- ✅ SQL injection prevention (parameterized queries)
- ✅ CORS configured properly
- ✅ Input validation on all forms
- ✅ Rate limiting (add via Cloudflare dashboard)
- ✅ DDoS protection (automatic with Cloudflare)

## 📝 Post-Deployment Tasks

1. **Update README** with production URL
2. **Configure analytics** (Google Analytics, Hotjar)
3. **Set up monitoring** (UptimeRobot, Pingdom)
4. **Test all forms** and ensure emails are being captured
5. **Check mobile responsiveness** on real devices
6. **Run accessibility audit** with WAVE or axe
7. **Submit sitemap** to Google Search Console
8. **Configure email notifications** for form submissions

## 🎉 Deployment Complete!

Your AI Horizon 2026 website is now live at:
**https://your-url.pages.dev**

Next steps:
1. Share the URL with stakeholders
2. Monitor traffic and engagement
3. Iterate based on user feedback
4. Plan Phase 2 features (see README.md)

---

## 📞 Support

If you encounter issues:

1. Check Cloudflare status: https://www.cloudflarestatus.com/
2. Review Wrangler docs: https://developers.cloudflare.com/workers/wrangler/
3. Community Discord: https://discord.gg/cloudflaredev
4. Email support: hello@aihorizon2026.com

---

**Last Updated:** January 2026  
**Deployment Target:** Cloudflare Pages + D1 Database  
**Estimated Time:** 15-30 minutes
