# BizzBuzz SEO Tool - API Keys Setup Guide

This guide will help you obtain the necessary API keys and credentials to unlock the full functionality of your BizzBuzz SEO audit tool.

## 🚀 Quick Start (Minimum Required)

The tool works out of the box for basic SEO auditing without any API keys. However, to unlock advanced features, you'll need to set up the following credentials.

## 📋 Priority Setup (Recommended Order)

### 1. OpenAI API Key (High Priority)

**Enables**: AI-powered content analysis, SEO recommendations, semantic gap analysis

**Steps to get your key:**

1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Click "Sign up" or "Log in" if you have an account
3. Once logged in, go to "API Keys" in the left sidebar
4. Click "Create new secret key"
5. Give it a name (e.g., "BizzBuzz SEO Tool")
6. Copy the key (starts with `sk-proj-` or `sk-`)
7. **Important**: Save this key immediately - you won't be able to see it again

**Add to your .env file:**

```
OPENAI_API_KEY=sk-proj-your-actual-key-here
```

**Cost**: Pay-per-use, typically $0.002 per 1K tokens (very affordable for SEO analysis)

---

### 2. SERP API Key (Medium Priority)

**Enables**: Real-time search engine results analysis, competitor tracking, keyword ranking

**Option A: SerpAPI (Recommended)**

1. Visit [SerpAPI](https://serpapi.com/)
2. Click "Sign Up"
3. Verify your email
4. Go to "Dashboard" → "API Key"
5. Copy your API key

**Option B: ScrapingBee**

1. Visit [ScrapingBee](https://www.scrapingbee.com/)
2. Sign up for an account
3. Go to your dashboard
4. Copy your API key

**Add to your .env file:**

```
SERP_API_KEY=your-serp-api-key-here
```

**Cost**: SerpAPI offers 100 free searches/month, then $50/month for 5,000 searches

---

### 3. Google Services Setup (Medium Priority)

**Enables**: Google Analytics data, Search Console integration, Google Ads insights

**Steps:**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project:

   - Click "Select a project" → "New Project"
   - Name it "BizzBuzz SEO Tool"
   - Click "Create"

3. Enable required APIs:

   - Go to "APIs & Services" → "Library"
   - Search and enable these APIs:
     - Google Analytics Reporting API
     - Google Search Console API
     - Google Analytics Data API

4. Create Service Account:

   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "Service Account"
   - Name: "bizzbuzz-seo-service"
   - Click "Create and Continue"
   - Skip role assignment for now
   - Click "Done"

5. Generate Key File:

   - Click on the service account you just created
   - Go to "Keys" tab
   - Click "Add Key" → "Create new key"
   - Choose "JSON" format
   - Download the file

6. **Important**:
   - Create a folder called `keys` inside your `backend` folder
   - Rename the downloaded file to `google-service-account.json`
   - Place it in `backend/keys/google-service-account.json`

**Your .env file should have:**

```
GOOGLE_APPLICATION_CREDENTIALS=./keys/google-service-account.json
```

**Cost**: Free for most usage levels

---

### 4. Search Volume API (Optional)

**Enables**: Keyword search volume data, competition analysis

**Option A: SEMrush API**

1. Visit [SEMrush API Documentation](https://www.semrush.com/api-documentation/)
2. Sign up for SEMrush account
3. Go to "Profile" → "API"
4. Generate API key

**Option B: Ahrefs API**

1. Visit [Ahrefs API](https://ahrefs.com/api)
2. Sign up for Ahrefs account
3. Subscribe to API access
4. Get your API key from dashboard

**Add to your .env file:**

```
SEARCH_VOLUME_API_KEY=your-search-volume-api-key
```

**Cost**: SEMrush starts at $119/month, Ahrefs starts at $99/month

---

## 🔗 Social Media Integration (Optional)

These are only needed if you want to use the social media posting features.

### LinkedIn OAuth Setup

1. Go to [LinkedIn Developer Portal](https://www.linkedin.com/developers/)
2. Click "Create App"
3. Fill in app details:
   - App name: "BizzBuzz SEO Tool"
   - LinkedIn Page: Your company page
   - App logo: Upload any logo
4. In "Auth" tab, add redirect URL: `http://localhost:4000/auth/linkedin/callback`
5. Copy Client ID and Client Secret

**Add to .env:**

```
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
```

### Facebook/Instagram OAuth Setup

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click "Create App" → "Business" type
3. Add "Facebook Login" product
4. In Facebook Login settings, add redirect URI: `http://localhost:4000/auth/facebook/callback`
5. Copy App ID and App Secret from "Settings" → "Basic"

**Add to .env:**

```
FB_APP_ID=your_facebook_app_id
FB_APP_SECRET=your_facebook_app_secret
```

### Google OAuth (YouTube) Setup

1. In your Google Cloud Console project
2. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
3. Choose "Web application"
4. Add redirect URI: `http://localhost:4000/auth/google/callback`
5. Copy Client ID and Client Secret

**Add to .env:**

```
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
```

---

## 📝 Final .env File Example

After setting up the keys, your `.env` file should look like this:

```env
PORT_API=4000
OPENAI_API_KEY=sk-proj-your-openai-key-here
GOOGLE_APPLICATION_CREDENTIALS=./keys/google-service-account.json
SERP_API_KEY=your-serp-api-key-here
SEARCH_VOLUME_API_KEY=your-search-volume-key-here
REDIS_URL=redis://localhost:6379

# OAuth credentials (optional - only needed for social media features)
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
LINKEDIN_REDIRECT_URI=http://localhost:4000/auth/linkedin/callback

FB_APP_ID=your_facebook_app_id
FB_APP_SECRET=your_facebook_app_secret
FB_REDIRECT_URI=http://localhost:4000/auth/facebook/callback

GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GOOGLE_REDIRECT_URI=http://localhost:4000/auth/google/callback
```

## 🔒 Security Notes

1. **Never commit your .env file to version control**
2. **Keep your API keys secure and private**
3. **Regenerate keys if you suspect they've been compromised**
4. **Use environment-specific keys for development vs production**

## 💰 Cost Summary

| Service         | Free Tier          | Paid Plans Start At             |
| --------------- | ------------------ | ------------------------------- |
| OpenAI API      | $5 free credit     | Pay-per-use (~$0.002/1K tokens) |
| SerpAPI         | 100 searches/month | $50/month (5K searches)         |
| Google Services | Generous free tier | Usually stays free              |
| SEMrush API     | Trial available    | $119/month                      |
| Ahrefs API      | No free tier       | $99/month                       |
| Social OAuth    | Free               | Free                            |

## 🆘 Need Help?

If you encounter any issues:

1. Double-check that all keys are copied correctly (no extra spaces)
2. Ensure the `backend/keys/` folder exists for Google credentials
3. Verify that redirect URLs match exactly in OAuth apps
4. Contact support with specific error messages

## ✅ Testing Your Setup

After adding the keys:

1. Restart your BizzBuzz application
2. Try running an audit - you should see enhanced AI analysis
3. Check the console for any API key related errors
4. Test social media connections if you set up OAuth

---

**Ready to unlock the full power of your SEO tool!** 🚀
