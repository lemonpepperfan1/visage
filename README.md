# Visage — AI Cosmetic Surgery Visualizer

A premium iOS app that lets users visualize cosmetic procedure results using AI (Replicate API), built with React Native + Expo.

## Tech Stack

- **React Native** with Expo
- **NativeWind** (Tailwind for RN) for styling
- **Replicate API** (stable-diffusion-img2img) for AI generation
- **Supabase** for auth + saved results
- **RevenueCat** for Apple in-app subscriptions
- **React Navigation** (Stack) for routing

## Project Structure

```
src/
├── components/
│   ├── BeforeAfterSlider.js   # Drag-to-reveal before/after comparison
│   ├── ProcedureCard.js       # Glassmorphism procedure selection card
│   ├── RenderCounter.js       # Free render dots indicator
│   ├── PaywallModal.js        # Subscription modal wrapper
│   └── LoadingReveal.js       # Cinematic loading animation
├── config/
│   ├── procedures.js          # All 6 procedure configs + prompts
│   └── env.js                 # Environment variable access
├── constants/
│   └── theme.js               # Colors, typography, spacing, shadows
├── hooks/
│   └── useAuth.js             # Auth context + Supabase session
├── navigation/
│   └── AppNavigator.js        # Stack navigator
├── screens/
│   ├── HomeScreen.js          # Dark luxury landing
│   ├── ProcedureScreen.js     # 6 procedure card grid
│   ├── UploadScreen.js        # Photo upload + guide overlay
│   ├── ProcessingScreen.js    # Cinematic AI processing
│   ├── ResultScreen.js        # Before/after slider reveal
│   ├── PaywallScreen.js       # Subscription tiers + Apple IAP
│   ├── AuthScreen.js          # Email sign up/in
│   └── DashboardScreen.js     # Saved results gallery
├── services/
│   ├── replicate.js           # Replicate API integration
│   ├── supabase.js            # Supabase client + helpers
│   └── revenuecat.js          # RevenueCat subscriptions
└── utils/
    └── renderCount.js         # AsyncStorage free render tracking
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file (already in `.gitignore`):
```
REPLICATE_API_TOKEN=r8_xxxxxxxxxxxx
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJxxxxxxxxxxxxxxxx
REVENUECAT_API_KEY=appl_xxxxxxxxxxxx
```

### 3. Supabase Setup

Create these tables in your Supabase project:

```sql
-- Profiles table
create table profiles (
  id uuid references auth.users primary key,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Results table
create table results (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  procedure_id text not null,
  original_image_url text,
  result_image_url text not null,
  created_at timestamptz default now()
);

-- RLS Policies
alter table profiles enable row level security;
alter table results enable row level security;

create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

create policy "Users can view own results" on results for select using (auth.uid() = user_id);
create policy "Users can insert own results" on results for insert with check (auth.uid() = user_id);
```

### 4. RevenueCat Setup

1. Create a RevenueCat account at revenuecat.com
2. Create an iOS app and add your Apple Shared Secret
3. Create products in App Store Connect:
   - `com.visage.basic.monthly` — $7.99/month
   - `com.visage.pro.monthly` — $14.99/month
4. Create Entitlements: `basic` and `pro`
5. Add your RevenueCat iOS API key to `.env`

### 5. Run the app
```bash
npx expo start
```

For iOS:
```bash
npx expo run:ios
```

## Pricing Tiers

| Feature | Basic ($7.99/mo) | Pro ($14.99/mo) |
|---------|-----------------|-----------------|
| Renders | 10/month | Unlimited |
| Procedures | All 6 | All 6 |
| Watermark | Yes | No |
| Processing | Standard | Priority |

## Free Tier
- 2 free renders, no account required
- Stored locally via AsyncStorage
- Paywall triggers after 2 renders

## Procedures

**Face:**
- Rhinoplasty — nose refinement
- Lip Filler — fuller lips
- Jawline Contouring — defined jawline
- Blepharoplasty — eye area refresh

**Body:**
- Breast Augmentation — natural enhancement
- BBL — Brazilian butt lift

## Design System

- **Background:** `#0A0A0A` / `#0F0F14`
- **Accent:** Rose gold `#B76E79`
- **Text:** Cream `#F5F0EB`
- Glassmorphism cards, dramatic transitions, cinematic processing screen
