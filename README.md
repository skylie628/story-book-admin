# 📚 StoryBook Admin Portal

Standalone admin portal for managing StoryBook content.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up environment
cp .env.local.example .env.local

# Edit .env.local with your API URL
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# Run development server
npm run dev

# Visit admin portal
open http://localhost:3001
```

## 📁 Project Structure

```
frontendadmin/
├── app/
│   ├── page.tsx                    # Dashboard
│   ├── layout.tsx                  # Root layout
│   ├── globals.css                 # Global styles
│   └── stories/
│       ├── page.tsx                # Stories list
│       ├── new/
│       │   └── page.tsx            # Create story
│       └── [id]/
│           └── edit/
│               └── page.tsx        # Edit story & pages
├── components/
│   └── AdminHeader.tsx             # Navigation header
├── services/api/
│   ├── client.ts                   # Axios client
│   ├── stories.ts                  # Stories API
│   └── admin.ts                    # Admin API
├── types/
│   ├── models.ts                   # Data models
│   └── api.ts                      # API types
└── .env.local                      # Environment config
```

## 🎯 Features

- ✅ Dashboard with statistics
- ✅ Stories management (CRUD)
- ✅ Page management for each story
- ✅ Search functionality
- ✅ Dark theme optimized for content management
- ✅ Fully responsive

## 🔧 Configuration

### Environment Variables

Create `.env.local`:

```env
# Required
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# Optional - Link to public site
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000
```

### Port Configuration

By default runs on port 3000. To change:

```bash
# Development
npm run dev -- -p 3001

# Production
npm run build
npm run start -- -p 3001
```

## 🚢 Deployment

### Option 1: Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Option 2: Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Option 3: Traditional Server

```bash
npm run build
npm run start
```

## 📋 API Requirements

The admin portal expects these endpoints:

### Stories
- `GET /stories?page=1&limit=100` - List stories
- `GET /stories/:id` - Get single story
- `POST /stories` - Create story
- `PATCH /stories/:id` - Update story
- `DELETE /stories/:id` - Delete story

### Pages
- `GET /stories/:id/pages` - List pages
- `POST /stories/:id/pages` - Create page
- `PATCH /stories/:id/pages/:pageId` - Update page
- `DELETE /stories/:id/pages/:pageId` - Delete page

## 🔒 Security

### Authentication (Recommended)

Add to `services/api/client.ts`:

```typescript
// Request interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Environment-Based Access

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    // Add your auth check here
    const token = request.cookies.get('adminToken');
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
}
```

## 🎨 Customization

### Colors

Edit `app/globals.css`:

```css
:root {
  --admin-primary: #9333ea;    /* Purple */
  --admin-secondary: #ec4899;  /* Pink */
  --admin-success: #10b981;    /* Green */
  --admin-danger: #ef4444;     /* Red */
}
```

### Branding

Edit `components/AdminHeader.tsx`:

```tsx
<h1 className="text-2xl font-bold text-white">
  Your Brand <span className="text-purple-400">Admin</span>
</h1>
```

## 📊 Performance

- Built with Next.js 14 App Router
- Server-side rendering for fast initial load
- Image optimization with next/image
- Automatic code splitting
- Production build optimizations

## 🐛 Troubleshooting

### Port already in use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

### API connection failed
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Ensure backend is running
- Check CORS settings on API

### Build errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

## 📚 Documentation

- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [TypeScript](https://www.typescriptlang.org/docs)

## 🤝 Support

For issues or questions, refer to the main project documentation.

---

**Last Updated**: November 3, 2025  
**Framework**: Next.js 14 + TypeScript + Tailwind CSS
