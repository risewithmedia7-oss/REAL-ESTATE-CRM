# Estate Luxe Glow - Luxury Real Estate Platform

A comprehensive luxury real estate management platform with an admin dashboard for managing properties, tracking bookings, and handling customer inquiries.

## 🌟 Features

### 🏠 For Customers
- **Browse Luxury Properties**: Explore a curated collection of high-end properties
- **Property Filters**: Filter by type (Houses, Apartments, Land, Commercial) and location
- **Detailed Views**: See complete property information with amenities and features
- **Easy Booking**: Schedule property viewing calls with preferred time slots
- **Direct Contact**: Separate phone numbers for each property

### 👨‍💼 For Admins
- **Complete Property Management**: Upload, edit, and delete property listings
- **Estate Area Organization**: Group and manage properties by areas
- **Phone Management**: Set unique phone numbers for each property
- **Booking Dashboard**: View and manage all customer booking requests
- **Call Tracking**: Record when calls were made and by whom
- **Booking Status Workflow**: Track bookings from pending to completed

## 🏗️ Technology Stack

### Frontend
- **React 18.3** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Shadcn/UI** - Component library
- **Framer Motion** - Animations
- **React Router** - Navigation
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB Atlas** - Database (cloud-hosted)
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcryptjs** - Password hashing

## 📋 Prerequisites

- Node.js 18+ 
- npm or bun package manager
- MongoDB Atlas account (free tier available at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas))

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd estate-luxe-glow
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB connection string
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/estate-luxe-glow
# JWT_SECRET=your_secret_key
# ADMIN_EMAIL=admin@estateluxeglow.com
# ADMIN_PASSWORD=admin_password_123

# Start backend server
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend Setup

```bash
# In root directory (not backend folder)
npm install

# Frontend is already configured to connect to backend
# Update .env.local if needed:
# VITE_API_URL=http://localhost:5000/api

# Start frontend
npm run dev
```

Frontend runs on `http://localhost:5173`

## 🎯 Quick Start

### For Users:
1. Open http://localhost:5173
2. Click "Properties" to browse listings
3. Click "Book a Call" on any property
4. Fill in your details and submit

### For Admins:
1. Go to http://localhost:5173/admin/login
2. Login with:
   - Email: `admin@estateluxeglow.com`
   - Password: `admin_password_123`
3. Manage properties and bookings from the dashboard

## 📁 Project Structure

```
estate-luxe-glow/
├── backend/                      # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── models/              # Database schemas
│   │   ├── controllers/         # Business logic
│   │   ├── routes/              # API endpoints
│   │   ├── middleware/          # Authentication
│   │   └── server.js            # Main server
│   └── package.json
│
├── src/                         # React frontend
│   ├── pages/
│   │   ├── AdminLogin.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminProperties.tsx
│   │   ├── AdminBookings.tsx
│   │   ├── Properties.tsx
│   │   └── PropertyDetails.tsx
│   ├── components/
│   │   ├── AuthContext.tsx      # Auth state management
│   │   ├── ProtectedRoute.tsx   # Route protection
│   │   ├── BookingModal.tsx     # Booking form
│   │   └── ...
│   ├── lib/
│   │   └── api.ts               # API client
│   └── App.tsx
│
├── SETUP_GUIDE.md               # Detailed setup instructions
└── IMPLEMENTATION_SUMMARY.md    # What was implemented
```

## 🔑 Key Features

### 1. Property Management
Create, edit, and delete properties with:
- Multiple property types (House, Land, Apartment, Commercial)
- Detailed descriptions and amenities
- Individual phone numbers per property
- Estate area organization
- Status tracking (Available, Pending, Sold)

### 2. Booking System
Customers can book property viewings with:
- Name and contact information
- Preferred date and time slots
- Automatic booking confirmation
- Email notifications (extensible)

### 3. Admin Dashboard
Complete management interface with:
- Property CRUD operations
- Booking list with filters
- Customer information display
- Call tracking with timestamps
- Call notes for follow-ups
- Status management

### 4. Authentication
Secure admin access with:
- Email/password login
- JWT token-based authentication
- Protected admin routes
- 24-hour token expiration
- Session persistence

## 📊 Database Schema

### Properties
```javascript
{
  title: String,
  type: 'House' | 'Land' | 'Apartment' | 'Commercial',
  price: String,
  location: String,
  bedrooms: Number,
  bathrooms: Number,
  sqft: String,
  description: String,
  features: [String],
  phone: String,
  images: [String],
  area: String,
  status: 'Available' | 'Sold' | 'Pending'
}
```

### Bookings
```javascript
{
  propertyId: ObjectId,
  propertyTitle: String,
  propertyPhone: String,
  userName: String,
  userEmail: String,
  userPhone: String,
  date: Date,
  timeSlot: String,
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled',
  notes: String,
  calledBy: ObjectId,
  calledAt: Date
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Register new admin

### Properties
- `GET /api/properties` - Get all properties
- `GET /api/properties/:id` - Get single property
- `POST /api/properties` - Create (admin only)
- `PUT /api/properties/:id` - Update (admin only)
- `DELETE /api/properties/:id` - Delete (admin only)
- `GET /api/properties/type/:type` - Filter by type
- `GET /api/properties/area/:area` - Filter by area

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get all (admin only)
- `PUT /api/bookings/:id/status` - Update status (admin only)
- `PUT /api/bookings/:id/called` - Mark as called (admin only)

## 🔐 Security

- **Password Hashing**: Bcryptjs with 10 salt rounds
- **JWT Authentication**: 24-hour expiration
- **Protected Routes**: Admin pages require valid token
- **CORS Enabled**: Configured for development
- **Input Validation**: Server-side validation on all inputs

## 🐛 Troubleshooting

### Backend Won't Connect to MongoDB
- Check MongoDB Atlas connection string in `.env`
- Verify IP whitelist in MongoDB Atlas settings
- Ensure network is accessible to Atlas cluster

### Frontend Can't Connect to Backend
- Verify backend is running on port 5000
- Check `.env.local` has correct `VITE_API_URL`
- Clear browser cache and reload
- Check browser console for CORS errors

### Admin Login Fails
- Verify credentials in `.env` file
- Check MongoDB connection
- Restart backend server

## 📚 Additional Documentation

- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Comprehensive setup and usage guide
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - Technical implementation details

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Set environment variable: `VITE_API_URL=<production-api-url>`
4. Deploy

### Backend Deployment (Heroku/Railway)
1. Set environment variables
2. Push to deployment platform
3. Backend will start automatically

## 📝 Available Scripts

### Frontend
```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run ESLint
npm run test      # Run tests
```

### Backend
```bash
npm run dev       # Start with auto-reload
npm start         # Start production server
```

## 🎨 UI/UX Features

- Modern dark theme optimized for luxury real estate
- Smooth animations with Framer Motion
- Responsive design (mobile, tablet, desktop)
- Glassmorphism effects
- Clear error messages and loading states
- Intuitive admin dashboard

## 🤝 Contributing

1. Create a feature branch
2. Commit your changes
3. Push to the branch
4. Open a pull request

## 📄 License

This project is the property of Estate Luxe Glow.

## 📞 Support

For issues or questions, please refer to the documentation or contact the development team.

---

**Built with ❤️ for luxury real estate management**

