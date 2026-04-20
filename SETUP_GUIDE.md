# Estate Luxe Glow - Real Estate Platform

A complete luxury real estate property management platform with admin panel, property listings, and automated booking system.

## 🎯 Features

### For Users
- Browse luxury properties (Houses, Apartments, Land, Commercial)
- Filter properties by type and location
- View detailed property information with images
- Book property viewing calls with available time slots
- Separate phone numbers for each property

### For Admins
- **Property Management**: Upload, edit, delete and manage properties
- **Edit Estate Areas**: Organize properties by areas/locations
- **Booking Management**: View all bookings for each property
- **Call Tracking**: Track who called customers and when
- **Status Management**: Mark bookings as pending, confirmed, completed, or cancelled
- **Admin Dashboard**: Overview of all bookings and properties

## 🏗️ Project Structure

```
estate-luxe-glow/
├── frontend/          # React + TypeScript + Vite
│   ├── src/
│   │   ├── pages/
│   │   │   ├── AdminLogin.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── AdminProperties.tsx
│   │   │   ├── AdminBookings.tsx
│   │   │   ├── Properties.tsx
│   │   │   └── PropertyDetails.tsx
│   │   ├── components/
│   │   │   ├── AuthContext.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── BookingModal.tsx
│   │   │   └── (other UI components)
│   │   └── lib/api.ts
│   └── .env.local
│
├── backend/           # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── models/
│   │   │   ├── Property.js
│   │   │   ├── Booking.js
│   │   │   └── Admin.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── propertyController.js
│   │   │   └── bookingController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── propertyRoutes.js
│   │   │   └── bookingRoutes.js
│   │   ├── middleware/auth.js
│   │   └── server.js
│   ├── package.json
│   └── .env
│
└── Documentation files
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/bun
- MongoDB Atlas account (free tier available)
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure MongoDB Atlas**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a free cluster
   - Get your connection string
   - Create a `.env` file based on `.env.example`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/estate-luxe-glow
   JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars
   ADMIN_EMAIL=admin@estateluxeglow.com
   ADMIN_PASSWORD=admin_password_123
   PORT=5000
   NODE_ENV=development
   ```

4. **Start the backend server**
   ```bash
   npm run dev
   ```
   The API will run on `http://localhost:5000`

### Frontend Setup

1. **In the root directory (not backend folder)**
   ```bash
   npm install
   ```

2. **Configure API endpoint** - Create/update `.env.local`:
   ```
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   The app will run on `http://localhost:5173`

## 📱 Using the Platform

### For Regular Users

1. **Browse Properties**
   - Go to http://localhost:5173/properties
   - Filter by property type and location
   - Click on any property to view details

2. **Book a Call**
   - Click "Book a Call" on any property
   - Fill in your details:
     - Full Name
     - Email
     - Phone Number
     - Preferred Date
     - Preferred Time Slot
   - Submit to confirm booking

### For Admins

1. **Login to Admin Panel**
   - Go to http://localhost:5173/admin/login
   - Use credentials:
     - Email: `admin@estateluxeglow.com`
     - Password: `admin_password_123`

2. **Manage Properties**
   - Click "Properties" on dashboard
   - **Add Property**: Click "Add Property" button
     - Fill in all property details
     - Set property type (House, Land, Apartment, Commercial)
     - Separate phone number for property
     - Define estate area
     - Save
   - **Edit Property**: Click edit icon on property card
   - **Delete Property**: Click delete icon (with confirmation)

3. **View & Manage Bookings**
   - Click "Bookings" on dashboard
   - View all bookings with customer information
   - **Mark as Called**:
     - Click "Mark Called" button
     - Add call notes
     - Confirm to update status
   - **Change Status**: Use dropdown to update booking status
   - **Filter Bookings**: Filter by status (All, Pending, Confirmed, Completed, Cancelled)

## 🔑 Key Data Models

### Property Model
```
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
  phone: String,           // Separate phone per property
  images: [String],
  area: String,            // Estate area
  status: 'Available' | 'Sold' | 'Pending'
}
```

### Booking Model
```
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
  calledBy: ObjectId,      // Admin who called
  calledAt: Date
}
```

### Admin User Model
```
{
  email: String,
  password: String (hashed),
  name: String,
  role: 'admin' | 'superadmin'
}
```

## 🔒 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Register new admin

### Properties (Protected routes require JWT token)
- `GET /api/properties` - Get all properties
- `GET /api/properties/:id` - Get property by ID
- `GET /api/properties/type/:type` - Get properties by type
- `GET /api/properties/area/:area` - Get properties by area
- `POST /api/properties` - Create property (admin)
- `PUT /api/properties/:id` - Update property (admin)
- `DELETE /api/properties/:id` - Delete property (admin)

### Bookings
- `POST /api/bookings` - Create booking (public)
- `GET /api/bookings` - Get all bookings (admin)
- `GET /api/bookings/:id` - Get booking by ID (admin)
- `GET /api/bookings/property/:propertyId` - Get bookings for property (public)
- `PUT /api/bookings/:id/status` - Update booking status (admin)
- `PUT /api/bookings/:id/called` - Mark as called by admin (admin)

## 🔐 Authentication & Security

- **JWT Tokens**: 24-hour expiration
- **Password Hashing**: Using bcryptjs
- **Protected Routes**: Admin pages require valid JWT token
- **Automatic Token Refresh**: Token stored in localStorage
- **CORS**: Configured for development

## 🛠️ Admin Features Deep Dive

### Property Management
- Upload new properties with full details
- Edit all property information
- Different phone numbers per property type
- Organize by estates/areas
- Mark property status (Available, Pending, Sold)
- Support for multiple property types

### Booking Management Dashboard
- Real-time view of all bookings
- Quick stats: Total, Pending, Confirmed
- Filter bookings by status
- Customer information with clickable phone numbers
- Mark bookings as called
- Add call notes
- Track which admin called when

### Call Tracking
- See who from admin team called customer
- Record call timestamps
- Store call notes
- Change booking status to Confirmed/Completed
- Cancel bookings if needed

## 📊 Technology Stack

### Frontend
- React 18.3
- TypeScript
- Vite
- Tailwind CSS
- Shadcn/ui components
- Framer Motion (animations)
- React Router
- Axios
- date-fns

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT (jsonwebtoken)
- Bcryptjs (password hashing)
- CORS
- Dotenv

## 🚨 Troubleshooting

### Backend Connection Issues
- Verify MongoDB Atlas connection string
- Check firewall allows your IP
- Ensure port 5000 is not in use
- Check `.env` file has all required variables

### Frontend Cannot Connect to Backend
- Verify backend is running on port 5000
- Check `.env.local` has correct `VITE_API_URL`
- Clear browser cache and reload
- Check browser console for CORS errors

### Admin Login Not Working
- Verify admin email/password in `.env`
- Check MongoDB is running and connected
- Clear localStorage and try again
- Check backend console for errors

### Bookings Not Saving
- Ensure propertyId is passed to booking modal
- Verify backend is running
- Check network tab in browser dev tools
- Check backend logs for errors

## 📚 Additional Notes

### Customization

To customize admin credentials:
1. Update `.env` file with new email/password
2. Restart backend server
3. New credentials will be created automatically

To add more property types:
1. Update Property model in `backend/src/models/Property.js`
2. Update select options in `AdminProperties.tsx`
3. Restart both servers

### Database Backup

Create monthly backups of your MongoDB Atlas database:
1. Go to MongoDB Atlas Dashboard
2. Click on your cluster
3. Go to Backup tab
4. Follow backup and restore procedures

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review backend logs: `npm run dev`
3. Check frontend DevTools (F12)
4. Review MongoDB Atlas logs

## 📄 License

This project is part of the Estate Luxe Glow platform.

---

**Happy Property Management! 🏠**
