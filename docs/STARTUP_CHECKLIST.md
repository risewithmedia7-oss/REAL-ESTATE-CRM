# Estate Luxe Glow - Startup Checklist ✅

Complete this checklist to get your real estate platform running.

## ✅ Phase 1: Prerequisites (5 minutes)

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Have MongoDB Atlas account or create one at https://www.mongodb.com/cloud/atlas
- [ ] Project cloned/downloaded to your machine

## ✅ Phase 2: MongoDB Atlas Setup (10 minutes)

- [ ] Go to https://www.mongodb.com/cloud/atlas
- [ ] Create free account or login
- [ ] Create a new project (e.g., "Estate Luxe Glow")
- [ ] Create a new cluster (M0 free tier)
- [ ] Wait for cluster to be ready (2-5 minutes)
- [ ] Go to Database Access → Add User
  - [ ] Username: `estateadmin`
  - [ ] Password: Generate strong password and save it
  - [ ] Built-in Role: `Owner`
- [ ] Go to Network Access → Add IP Address
  - [ ] Click "Allow Access from Anywhere" (for development)
  - [ ] Or add your IP specifically
- [ ] Go to Clusters → Connect
  - [ ] Choose "Connect with MongoDB Compass" or "Drivers"
  - [ ] Copy the connection string
  - [ ] Replace `<password>` with your actual password
  - [ ] Replace `<dbname>` with `estate-luxe-glow`
  - [ ] Connection string should look like:
    ```
    mongodb+srv://estateadmin:password123@cluster.mongodb.net/estate-luxe-glow?retryWrites=true&w=majority
    ```
- [ ] Save this connection string (you'll need it for .env)

## ✅ Phase 3: Backend Setup (5 minutes)

### Step 1: Install Dependencies
```bash
cd backend
npm install
```
- [ ] Installation completes without errors

### Step 2: Create Environment File
Create file: `backend/.env`

Copy this template and fill in:
```
MONGODB_URI=mongodb+srv://estateadmin:PASSWORD@cluster.mongodb.net/estate-luxe-glow?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_make_it_at_least_32_characters_long
ADMIN_EMAIL=admin@estateluxeglow.com
ADMIN_PASSWORD=admin_password_123
PORT=5000
NODE_ENV=development
```

**Fields to Update:**
- [ ] `MONGODB_URI` - Paste your connection string from Atlas
- [ ] `JWT_SECRET` - Use a random string (e.g., `base64:$(openssl rand -base64 32)`)
- [ ] `ADMIN_EMAIL` - Enter your admin email
- [ ] `ADMIN_PASSWORD` - Enter a strong password
- [ ] Rest can stay as-is

### Step 3: Test Backend
```bash
npm run dev
```

Expected output:
- [ ] "MongoDB connected"
- [ ] "Server running on port 5000"
- [ ] "Default admin created" (first time only)

🎉 **Backend is running!** Leave it running and open a new terminal.

## ✅ Phase 4: Frontend Setup (3 minutes)

### Step 1: Navigate to Root
```bash
# In a NEW terminal, NOT the backend one
cd ..  # Go back to project root
```

### Step 2: Install Dependencies
```bash
npm install
```
- [ ] Installation completes without errors

### Step 3: Check Environment
The file `.env.local` is already set up with:
```
VITE_API_URL=http://localhost:5000/api
```
- [ ] .env.local exists and has correct URL

### Step 4: Start Frontend
```bash
npm run dev
```

Expected output:
- [ ] "Local: http://localhost:5173"
- [ ] "ready in XXX ms"

- [ ] Frontend is running!

## ✅ Phase 5: Verification (5 minutes)

### In Browser:
Open two tabs:

**Tab 1 - User Site:**
- [ ] Go to http://localhost:5173
- [ ] You see the beautiful homepage
- [ ] Can click "Properties" to see listings
- [ ] Can see "Admin" link in navbar

**Tab 2 - Admin Panel:**
- [ ] Go to http://localhost:5173/admin/login
- [ ] Login form appears
- [ ] Enter credentials:
  - [ ] Email: `admin@estateluxeglow.com`
  - [ ] Password: `admin_password_123`
- [ ] Click "Login"
- [ ] See Admin Dashboard with:
  - [ ] Properties card
  - [ ] Bookings card
  - [ ] Welcome message with admin name

### In Admin Dashboard:
- [ ] Click "Properties"
  - [ ] See "Add Property" button
  - [ ] See existing properties grid (if any)
- [ ] Click "Bookings" (back from dashboard)
  - [ ] See booking statistics
  - [ ] See "All Bookings" dropdown filter

- [ ] ✅ **Everything works!**

## ✅ Phase 6: Test Adding Property (5 minutes)

1. [ ] In Admin → Properties page
2. [ ] Click "Add Property" button
3. [ ] Fill in test property:
   - [ ] Title: "Test Luxury Villa"
   - [ ] Type: "House"
   - [ ] Price: "$5,000,000"
   - [ ] Location: "Test City, State"
   - [ ] Sqft: "10,000"
   - [ ] Description: "Beautiful test property"
   - [ ] Phone: "+1 (555) 123-4567"
   - [ ] Status: "Available"
4. [ ] Click "Create"
5. [ ] See property appears in grid
6. [ ] Property now appears in public Properties page

- [ ] ✅ Property creation works!

## ✅ Phase 7: Test Booking (5 minutes)

### From User Side:
1. [ ] Go to http://localhost:5173/properties
2. [ ] See your test property
3. [ ] Click "View Details" or "Book a Call"
4. [ ] In booking modal fill:
   - [ ] Name: "Test Customer"
   - [ ] Email: "test@example.com"
   - [ ] Phone: "+1 (555) 987-6543"
   - [ ] Date: Tomorrow's date
   - [ ] Time: Any slot
5. [ ] Click "Confirm Booking"
6. [ ] See "Booking Confirmed" message

### From Admin Side:
1. [ ] Go to Admin → Bookings
2. [ ] See your booking with:
   - [ ] Customer name
   - [ ] Property name
   - [ ] Date and time
   - [ ] Status: "Pending"
3. [ ] Click "Mark Called"
4. [ ] Add note: "Customer interested"
5. [ ] Click "Confirm Called"
6. [ ] Status changes to "Confirmed"
7. [ ] See timestamp when call was made

- [ ] ✅ Booking system works!

## ✅ Phase 8: Customization

Now that everything works, customize for your business:

### Update Admin Credentials
Edit `backend/.env`:
```
ADMIN_EMAIL=your_email@yourcompany.com
ADMIN_PASSWORD=your_secure_password_123
```
Then restart backend.

### Add Your Properties
1. Remove test property
2. Add real properties with:
   - [ ] Real locations
   - [ ] Real prices
   - [ ] Real phone numbers
   - [ ] Actual descriptions

### Organize by Areas
In property form, use "Area" field:
- [ ] "Beverly Hills"
- [ ] "Downtown LA"
- [ ] "Coastal Properties"
- [ ] etc.

### Property Types Best Practices
- [ ] Houses - Residential properties
- [ ] Land - Plots and land parcels
- [ ] Apartment - Multi-unit residential
- [ ] Commercial - Business properties

## ✅ Phase 9: Deployment Preparation

When ready to go live:

### Frontend Deployment (Vercel)
- [ ] Push to GitHub
- [ ] Connect repo to Vercel
- [ ] Set env var: `VITE_API_URL=<your-backend-url>`
- [ ] Deploy

### Backend Deployment (Railway/Heroku)
- [ ] Create account on deployment platform
- [ ] Connect GitHub repository
- [ ] Set environment variables (.env values)
- [ ] Deploy

## ✅ Maintenance Checklist

**Weekly:**
- [ ] Check pending bookings
- [ ] Call customers who booked
- [ ] Update booking statuses
- [ ] Review new property inquiries

**Monthly:**
- [ ] Review all bookings completed
- [ ] Check most popular properties
- [ ] Update property prices if needed
- [ ] Archive old listings

**Quarterly:**
- [ ] Change admin password
- [ ] Review admin access logs
- [ ] Backup database
- [ ] Plan new property additions

## 🆘 Troubleshooting

### Backend won't start
```bash
# Check MongoDB connection
# Verify .env file has MONGODB_URI
# Check IP is whitelisted in Atlas
# Restart: npm run dev
```

### Frontend can't connect to backend
```bash
# Check .env.local has correct VITE_API_URL
# Verify backend is running (should see "Server running on port 5000")
# Refresh frontend page
# Check browser console for CORS errors
```

### Admin login fails
```bash
# Verify credentials in backend .env
# Check MongoDB is connected
# Restart backend server
# Clear browser cache
```

### Bookings not showing
```bash
# Refresh page
# Check backend is running
# Look at browser console for errors
# Check MongoDB connection status
```

## 📚 What's Next?

- [ ] Read SETUP_GUIDE.md for detailed documentation
- [ ] Read ADMIN_QUICK_REFERENCE.md for daily operations
- [ ] Review IMPLEMENTATION_SUMMARY.md for technical details
- [ ] Customize colors and branding in Tailwind config
- [ ] Add your company logo in components
- [ ] Set up email notifications (optional enhancement)

## ✨ Success!

You now have a fully functional luxury real estate management platform!

**Your System:**
- ✅ User website to browse properties
- ✅ Booking system for property viewings
- ✅ Admin panel to manage everything
- ✅ Call tracking system
- ✅ Separate phone numbers per property
- ✅ Professional interface

**Next Steps:**
1. Add your properties
2. Share website link with your team
3. Start receiving bookings
4. Track all customer inquiries
5. Grow your real estate business!

---

**Questions?**
- Check the documentation files
- Review the source code comments
- Test features in sandbox mode
- Reach out to your development team

**Enjoy! 🏠✨**
