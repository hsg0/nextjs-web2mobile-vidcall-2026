# Environment Variables Setup

Create a `.env.local` file in this directory with the following variables:

```env
# Backend API URL (where your Express server is running)
NEXT_PUBLIC_API_URL=http://localhost:3001

# Agora App ID (get from Agora Console: https://console.agora.io)
NEXT_PUBLIC_AGORA_APP_ID=your_agora_app_id_here
```

## Getting Your Agora Credentials

1. Go to [Agora Console](https://console.agora.io)
2. Create a new project or select an existing one
3. Copy the **App ID** from the project settings
4. Make sure to also add the App Certificate to your backend `.env` file

## Running the Website

```bash
npm run dev
```

The website will be available at `http://localhost:3000`

