# ClockApp - Employee Time Tracking System

A modern, full-stack employee time tracking application built with Next.js, GraphQL, and PostgreSQL. Features location-based clock in/out, real-time analytics, and PWA capabilities.

## 🚀 Features

### Core Functionality
- **Smart Clock In/Out**: Location-based time tracking with manual override
- **Geofencing**: Automatic perimeter detection and notifications
- **Real-time Analytics**: Comprehensive dashboards for both admins and workers
- **Role-based Access**: Admin and Worker roles with different permissions
- **PWA Support**: Installable, offline-ready mobile experience

### Technical Features
- **GraphQL API**: Complete GraphQL implementation for all data operations
- **Authentication**: Auth0 integration with email and Google login
- **Database**: PostgreSQL with Prisma ORM
- **Responsive Design**: Mobile-first design with Ant Design + Tailwind CSS
- **Location Services**: HTML5 Geolocation API integration
- **Offline Support**: Service worker for offline functionality

## 🛠 Tech Stack

- **Frontend**: Next.js 15, React 19, React Context API
- **UI Framework**: Ant Design + Tailwind CSS
- **Backend**: GraphQL with Apollo Server
- **Database**: PostgreSQL + Prisma ORM
- **Authentication**: Auth0
- **Charts**: Chart.js + react-chartjs-2
- **PWA**: next-pwa
- **Location**: Geolib for distance calculations

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Auth0 account
- Git

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd my-app
npm install
```

### 2. Environment Setup

Copy the example environment file and fill in your credentials:

```bash
cp .env.example .env.local
```

Update `.env.local` with your actual values:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/clockapp"

# Auth0
AUTH0_SECRET="your-auth0-secret-key-here"
AUTH0_BASE_URL="http://localhost:3000"
AUTH0_ISSUER_BASE_URL="https://your-domain.auth0.com"
AUTH0_CLIENT_ID="your-auth0-client-id"
AUTH0_CLIENT_SECRET="your-auth0-client-secret"

# Next.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret"

# GraphQL
GRAPHQL_ENDPOINT="http://localhost:3000/api/graphql"
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# (Optional) Seed the database
npm run db:seed
```

### 4. Auth0 Configuration

1. Create an Auth0 application
2. Set the following URLs in Auth0:
   - **Allowed Callback URLs**: `http://localhost:3000/api/auth/callback`
   - **Allowed Logout URLs**: `http://localhost:3000`
   - **Allowed Web Origins**: `http://localhost:3000`
3. Enable Google Social Connection (optional)
4. Set up roles: `ADMIN` and `WORKER`

### 5. Run the Application

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

Visit `http://localhost:12000` to see the application.

## 📱 PWA Installation

The app can be installed as a PWA on mobile devices and desktops:

1. Open the app in a browser
2. Look for the "Install" prompt or "Add to Home Screen" option
3. Follow the installation prompts

## 🏗 Project Structure

```
src/
├── components/          # React components
│   ├── AdminDashboard.js
│   ├── WorkerDashboard.js
│   ├── NavBar.js
│   └── AnalyticsChart.js
├── context/            # React Context providers
│   └── AppContext.js
├── lib/               # Utility libraries
│   ├── prisma.js
│   └── apollo-client.js
├── pages/             # Next.js pages
│   ├── api/           # API routes
│   │   ├── auth/      # Auth0 routes
│   │   └── graphql.js # GraphQL endpoint
│   ├── dashboard.js
│   ├── analytics.js
│   ├── profile.js
│   └── settings.js
└── styles/            # CSS styles
    └── globals.css

prisma/
├── schema.prisma      # Database schema
└── migrations/        # Database migrations

public/
├── manifest.json      # PWA manifest
└── icons/            # PWA icons
```

## 🔧 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:migrate   # Run Prisma migrations
npm run db:generate  # Generate Prisma client
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed the database
```

## 📊 Database Schema

### User
- `id`: Unique identifier
- `name`: User's full name
- `email`: Email address (unique)
- `role`: ADMIN or WORKER
- `createdAt`: Account creation timestamp

### Perimeter
- `id`: Unique identifier
- `lat`: Latitude coordinate
- `lng`: Longitude coordinate
- `radius`: Radius in meters
- `createdBy`: Admin who created the perimeter

### ClockEvent
- `id`: Unique identifier
- `userId`: Reference to user
- `clockType`: IN or OUT
- `lat/lng`: Location coordinates
- `note`: Optional note
- `timestamp`: Event timestamp

### Analytics
- `id`: Unique identifier
- `userId`: Reference to user
- `date`: Date of analytics
- `totalHours`: Daily hours worked
- `clockIns/clockOuts`: Number of events
- `weeklyHours/monthlyHours`: Aggregated hours

## 🔐 Security Features

- **Authentication**: Secure Auth0 integration
- **Authorization**: Role-based access control
- **Data Validation**: Input validation on all endpoints
- **CORS**: Properly configured CORS headers
- **Environment Variables**: Sensitive data in environment variables

## 📱 Mobile Features

- **Responsive Design**: Optimized for all screen sizes
- **Touch-friendly**: Large buttons and touch targets
- **Offline Support**: Works without internet connection
- **Location Services**: GPS integration for automatic tracking
- **Push Notifications**: Real-time alerts and reminders

## 🚀 Deployment

### Vercel Deployment

1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment

1. Build the application: `npm run build`
2. Set up PostgreSQL database
3. Configure environment variables
4. Start the application: `npm start`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🔄 Updates

The application includes:
- Automatic dependency updates
- Security patches
- Feature enhancements
- Performance optimizations

---

Built with ❤️ using modern web technologies.
