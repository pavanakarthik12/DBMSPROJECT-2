# VJIT Hostel - Vercel Deployment Guide

This guide will help you deploy the VJIT Hostel Management Platform to Vercel for production use.

## Prerequisites

- [ ] Application working locally (completed SETUP_INSTRUCTIONS.md)
- [ ] GitHub account
- [ ] Vercel account (free tier is fine)
- [ ] Supabase project already set up

## Step 1: Prepare for Deployment

### 1.1 Verify Local Build

First, make sure your application builds successfully:

```bash
npm run build
```

If you see errors, fix them before proceeding. A successful build will show:

```
✓ Compiled successfully
✓ Collecting page data
✓ Generating static pages
✓ Finalizing page optimization
```

### 1.2 Test Production Build Locally

```bash
npm run build
npm start
```

Visit `http://localhost:3000` and test:
- Landing page loads
- Login works
- Navigation functions

## Step 2: Push Code to GitHub

### 2.1 Initialize Git Repository (if not done)

```bash
git init
git add .
git commit -m "Initial commit: VJIT Hostel Management Platform"
```

### 2.2 Create GitHub Repository

1. Go to [https://github.com/new](https://github.com/new)
2. Name: `vjit-hostel-management`
3. Description: "Hostel Management Platform for Vidya Jyothi Institute of Technology"
4. Set to **Private** (recommended for college projects)
5. Do NOT initialize with README (you already have one)
6. Click "Create repository"

### 2.3 Push to GitHub

Copy the commands from GitHub and run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/vjit-hostel-management.git
git branch -M main
git push -u origin main
```

**Important**: Make sure `.env.local` is NOT pushed (it's in `.gitignore`).

## Step 3: Deploy to Vercel

### 3.1 Sign Up / Log In to Vercel

1. Go to [https://vercel.com](https://vercel.com)
2. Click "Sign Up" or "Log In"
3. Choose "Continue with GitHub"
4. Authorize Vercel to access your GitHub

### 3.2 Import Project

1. On Vercel dashboard, click "Add New..." → "Project"
2. Find your `vjit-hostel-management` repository
3. Click "Import"

### 3.3 Configure Project

**Framework Preset**: Next.js (should be auto-detected)

**Root Directory**: Leave as `./`

**Build Settings**: Leave as default
- Build Command: `next build`
- Output Directory: `.next`
- Install Command: `npm install`

### 3.4 Add Environment Variables

Click "Environment Variables" and add these:

| Name | Value | Notes |
|------|-------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` | From your Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJxxx...` | From Supabase → Settings → API |
| `NEXT_PUBLIC_APP_NAME` | `VJIT Hostel` | Your app name |
| `NEXT_PUBLIC_INSTITUTION_NAME` | `Vidya Jyothi Institute of Technology` | College name |

**How to get Supabase values:**
1. Go to your Supabase project
2. Settings → API
3. Copy "Project URL" and "anon public" key

### 3.5 Deploy

1. Click "Deploy"
2. Wait 2-3 minutes for deployment
3. You'll see a success screen with your live URL

## Step 4: Configure Supabase for Production

### 4.1 Update Authentication URLs

Your Vercel URL will be something like: `https://vjit-hostel-xxxxx.vercel.app`

1. Go to Supabase Dashboard
2. Navigate to **Authentication** → **URL Configuration**
3. Update these fields:

**Site URL:**
```
https://your-vercel-url.vercel.app
```

**Redirect URLs** (add both):
```
https://your-vercel-url.vercel.app/**
https://your-vercel-url.vercel.app/auth/callback
```

4. Click "Save"

### 4.2 Test Authentication

1. Visit your Vercel URL
2. Try logging in with demo credentials
3. Should redirect properly after login

## Step 5: Verify Deployment

### 5.1 Test Checklist

Visit your deployed site and test:

- [ ] Landing page loads
- [ ] All images and assets load
- [ ] Navigation works
- [ ] Student login works
- [ ] Admin login works
- [ ] Dashboard loads after login
- [ ] Database queries work
- [ ] No console errors

### 5.2 Check Vercel Logs

If something doesn't work:

1. Go to Vercel Dashboard → Your Project
2. Click "Deployments"
3. Click your deployment
4. Check "Runtime Logs" for errors

### 5.3 Check Supabase Logs

1. Go to Supabase Dashboard
2. Navigate to "Database" → "Query Performance"
3. Check for failed queries or errors

## Step 6: Custom Domain (Optional)

### 6.1 Add Custom Domain in Vercel

1. In Vercel Dashboard → Your Project → Settings
2. Click "Domains"
3. Add your domain (e.g., `hostel.vjit.ac.in`)
4. Follow Vercel's DNS configuration instructions

### 6.2 Update Supabase URLs

After adding custom domain:
1. Update Supabase Authentication URLs
2. Add your custom domain to redirect URLs

## Step 7: Production Checklist

Before sharing with users:

### Security
- [ ] Change all demo passwords
- [ ] Review RLS policies
- [ ] Enable email confirmation (Supabase Auth settings)
- [ ] Set up password reset email templates
- [ ] Review and restrict API access if needed

### Configuration
- [ ] Update system settings in database
- [ ] Add real contact information
- [ ] Configure gate timings
- [ ] Set up actual hostel structure (hostels, blocks, rooms)
- [ ] Add real food items

### Content
- [ ] Update about page content
- [ ] Add FAQ content
- [ ] Configure hostel rules
- [ ] Set up initial notices

### Testing
- [ ] Create real admin account
- [ ] Test all major workflows
- [ ] Test on mobile devices
- [ ] Test on different browsers
- [ ] Load test with multiple users

## Step 8: Ongoing Maintenance

### Monitor Performance

**Vercel:**
- Check deployment logs regularly
- Monitor bandwidth usage
- Watch for errors in runtime logs

**Supabase:**
- Monitor database size (free tier: 500 MB)
- Check query performance
- Review RLS policy hits

### Database Backups

Supabase automatic backups (Free tier):
- Daily backups for 7 days
- For production, consider paid plan for point-in-time recovery

**Manual backup:**
1. Supabase Dashboard → Database → Backups
2. Click "Create backup"

### Update Demo Data

Periodically clean up:
- Old notifications
- Expired notices
- Completed leave requests
- Resolved complaints

## Troubleshooting

### "Network request failed"

**Problem**: Frontend can't reach Supabase

**Solution:**
1. Verify environment variables in Vercel
2. Check Supabase project is active
3. Redeploy: Vercel Dashboard → Deployments → ⋯ → Redeploy

### "Authentication Error"

**Problem**: Login not working in production

**Solution:**
1. Check Supabase Auth URL configuration
2. Verify redirect URLs include your Vercel domain
3. Check environment variables are correct

### "Build Failed"

**Problem**: Deployment fails during build

**Solution:**
1. Check Vercel build logs for specific error
2. Verify local build works: `npm run build`
3. Check all imports are correct (case-sensitive)
4. Ensure all dependencies are in package.json

### "Database Error"

**Problem**: Database queries failing

**Solution:**
1. Check Supabase project is active
2. Verify anon key is correct
3. Check RLS policies aren't too restrictive
4. Review Supabase logs for specific errors

## Vercel Free Tier Limits

Be aware of these limits:

- **Bandwidth**: 100 GB/month
- **Build Time**: 100 hours/month
- **Serverless Function Execution**: 100 GB-hours/month
- **Image Optimization**: 1,000 source images/month

For a college hostel (100-500 students), free tier should be sufficient.

## Supabase Free Tier Limits

- **Database**: 500 MB storage
- **Storage**: 1 GB file storage
- **Bandwidth**: 2 GB/month
- **API Requests**: Unlimited (with rate limiting)

If you exceed:
- Database: Optimize by archiving old data
- Storage: Compress images, delete old files
- Bandwidth: Consider upgrading plan

## Cost Estimates for Production

**Free Option** (Sufficient for 500 students):
- Vercel: Free
- Supabase: Free
- **Total: $0/month**

**Recommended Paid Option** (Better performance, 1000+ students):
- Vercel Pro: $20/month
- Supabase Pro: $25/month
- **Total: $45/month**

## Automatic Deployments

Once set up, deployments are automatic:

1. Make changes locally
2. Commit to git: `git commit -m "Add feature"`
3. Push to GitHub: `git push`
4. Vercel automatically deploys
5. Live in 2-3 minutes

**Branch Previews:**
- Create new branch: Feature gets preview URL
- Main branch: Automatically updates production

## Best Practices

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes, then commit
git add .
git commit -m "Add new feature"

# Push to GitHub
git push origin feature/new-feature

# Create Pull Request on GitHub
# Merge to main when ready
# Vercel auto-deploys
```

### Environment Variables
- Never commit `.env.local`
- Always use Vercel dashboard for production env vars
- Keep separate Supabase projects for dev/prod

### Database Changes
- Test schema changes locally first
- Apply to production carefully
- Keep migration SQL files for rollback

## Rollback Strategy

If something breaks in production:

**Instant Rollback:**
1. Vercel Dashboard → Deployments
2. Find last working deployment
3. Click ⋯ → "Promote to Production"

**Code Rollback:**
```bash
git revert HEAD
git push
```

## Support & Resources

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs

## Success Checklist

Before considering deployment complete:

- [ ] Application deployed to Vercel
- [ ] Custom domain configured (if applicable)
- [ ] Environment variables set correctly
- [ ] Supabase Auth URLs updated
- [ ] Demo accounts work in production
- [ ] All features tested in production
- [ ] Mobile responsiveness verified
- [ ] Database backups configured
- [ ] Monitoring set up
- [ ] Admin account created
- [ ] Demo credentials changed
- [ ] Documentation updated with production URLs

---

**Congratulations!** Your VJIT Hostel Management Platform is now live and ready for use.

## Post-Deployment

Share the production URL with:
- Faculty for review
- Select students for beta testing
- Administration for feedback

Collect feedback and iterate!
