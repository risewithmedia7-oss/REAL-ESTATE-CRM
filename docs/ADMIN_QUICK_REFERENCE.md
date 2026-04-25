# Quick Reference Guide - Admin Features

## 🚀 Getting Started (5 minutes)

### Prerequisites
1. Node.js 18+ installed
2. MongoDB Atlas account (free)
3. Clone the project

### Startup Sequence
```bash
# Terminal 1 - Backend
cd backend
npm install
# Create .env file (see below)
npm run dev
# Backend should say: "Server running on port 5000"

# Terminal 2 - Frontend  
npm install
npm run dev
# Frontend should say: "Local: http://localhost:5173"
```

### Create Backend .env File
Create `backend/.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/estate-luxe-glow
JWT_SECRET=put_your_random_secret_key_here_at_least_32_chars_long
ADMIN_EMAIL=admin@estateluxeglow.com
ADMIN_PASSWORD=admin_password_123
PORT=5000
NODE_ENV=development
```

## 🔐 Admin Login

**URL:** `http://localhost:5173/admin/login`

**Default Credentials:**
- Email: `admin@estateluxeglow.com`
- Password: `admin_password_123`

(Change these in backend .env file after first login)

## 📊 Admin Dashboard

After login, you'll see the main dashboard with two options:

### 1️⃣ Properties Management

**Access:** Click "Properties" card on dashboard

**What you can do:**
- ➕ **Add Property** - Click "Add Property" button
- ✏️ **Edit Property** - Click edit icon on any property card
- 🗑️ **Delete Property** - Click delete icon (with confirmation)
- 🔍 **View All** - See grid of all properties

**Adding a Property - Required Fields:**
- Title (e.g., "Villa Serenità")
- Type (House / Land / Apartment / Commercial)
- Price (e.g., "$12,500,000")
- Location (e.g., "Beverly Hills, CA")
- Sqft (e.g., "14,200")
- Description (detailed info about property)
- Phone (unique phone for this property)
- Status (Available / Pending / Sold)

**Optional Fields:**
- Bedrooms/Bathrooms (for residential)
- Area (estate name/region)
- Features (list of amenities)

**Example Property Data:**
```
Title: Luxury Beachfront Villa
Type: House
Price: $5,000,000
Location: Malibu, CA
Bedrooms: 5
Bathrooms: 4
Sqft: 8,500
Phone: +1 (310) 555-0001
Area: Malibu Collection
Status: Available
Description: Stunning oceanfront property with private beach access...
Features: Pool, Hot Tub, Smart Home, Wine Cellar, 10-Car Garage
```

### 2️⃣ Bookings Management

**Access:** Click "Bookings" card on dashboard

**Dashboard Shows:**
- Total number of bookings
- Pending bookings count
- Confirmed bookings count

**For Each Booking You'll See:**
- 👤 Customer name, email, phone
- 🏠 Property name and phone
- 📅 Booking date and time
- 📞 Call status and who called

**Actions Available:**

**Mark as Called:**
1. Click "Mark Called" button on pending booking
2. Add call notes (what was discussed)
3. Click "Confirm Called"
4. Status automatically changes to "Confirmed"

**Change Status:**
- Use dropdown on right of each booking
- Options: Pending → Confirmed → Completed → Cancelled

**Filter Bookings:**
- Use top dropdown to filter by status
- Options: All / Pending / Confirmed / Completed / Cancelled

## 💡 Common Admin Tasks

### Task 1: Add a New Property
```
1. Go to Properties
2. Click "Add Property"
3. Fill in all required fields
4. Select property type
5. Enter unique phone number
6. Set status to "Available"
7. Click "Create"
```

### Task 2: Update Property Details
```
1. Go to Properties
2. Find the property card
3. Click edit icon (pencil)
4. Update any fields
5. Click "Update"
```

### Task 3: Mark a Call as Made
```
1. Go to Bookings
2. Find pending booking from customer
3. Click "Mark Called" button
4. Add notes (e.g., "Customer interested, will visit next week")
5. Click "Confirm Called"
6. Status changes to "Confirmed", timestamp recorded
```

### Task 4: Check Today's Bookings
```
1. Go to Bookings
2. Filter = "Pending" or "Confirmed"
3. Review dates to see today's appointments
4. Call customers for Today's bookings
5. Record call notes
```

## 📱 Phone Number Management

### Setting Separate Numbers per Property

Each property has its own phone number in the system:
- **Houses:** Property-specific number (e.g., +1 (310) 555-0001)
- **Land:** Land sales number (e.g., +1 (310) 555-0002)
- **Apartments:** Apartment complex number (e.g., +1 (213) 555-0001)
- **Commercial:** Commercial property number (e.g., +1 (310) 555-0003)

**When a customer books:**
✅ Their booking shows the property's specific phone number
✅ You can call that number to reach the dedicated team
✅ Customer sees that specific number in booking confirmation

**To change a property's phone:**
1. Go to Properties
2. Click edit on property
3. Update "Phone" field
4. Click "Update"
5. All future bookings will use new number

## 📈 Dashboard Statistics

**Card 1: Total Bookings**
- Shows lifetime total of all bookings
- Includes all statuses

**Card 2: Pending (Yellow)**
- Bookings not yet called
- These need your attention!
- Action: Mark as called after talking to customer

**Card 3: Confirmed (Green)**
- Bookings you've called
- Customers are interested
- Contact info recorded

## 🔄 Booking Workflow

```
Customer Books
     ↓
Booking Appears (Status: PENDING)
     ↓
You Call Customer (Mark Called)
     ↓
Status: CONFIRMED + Timestamp Recorded
     ↓
Customer Visits Property
     ↓
Update to COMPLETED or if no-show/cancelled: CANCELLED
```

## ⚙️ Settings

### Change Admin Password
- Currently: Edit .env file and restart backend
- Future: Will have settings page in admin panel

### Add New Admin Users
- Currently: Only possible at database level
- Contact: Modify database directly or ask backend admin

### Backup Data
- Automatic: MongoDB Atlas handles backups
- Manual: Export from Atlas dashboard

## 🆘 Troubleshooting

### Can't Login
- Check credentials match .env file
- Restart backend server
- Clear browser cache

### Bookings Not Showing
- Refresh page (Ctrl+R)
- Check backend is running
- Check MongoDB connection status

### Phone Numbers Not Updated
- Try logging out and back in
- Refresh page
- Restart frontend

### Can't Add Property
- Check all required fields filled
- Check phone number format
- Check backend console for errors

## 🎯 Daily Workflow

**Morning:**
```
1. Log in to admin panel
2. Check Bookings → Pending filter
3. See today's scheduled calls
4. Prepare property information
```

**During Day:**
```
1. Call customers for their scheduled times
2. Click "Mark Called" for each booking
3. Add call notes about their interests
4. Schedule property visits
```

**End of Day:**
```
1. Review Confirmed bookings
2. Note any follow-ups needed
3. Update completed visits to "Completed"
4. Close admin panel
```

## 📞 Property Phone Numbers - Best Practices

**Use Separate Numbers For:**
- Different property locations (e.g., North vs South office)
- Different property types (dedicated teams for each)
- Different price ranges (luxury vs standard)
- Specific sales team members

**Benefits:**
✅ Track which properties get most calls
✅ Route calls to right team/person
✅ Professional appearance for each property
✅ Better call organization

**Example Setup:**
```
Villa Properties:    +1 (310) 555-0001
Land/Plots:         +1 (310) 555-0002
Apartments:         +1 (213) 555-0001
Commercial:         +1 (310) 555-0003
```

## 🔒 Security Reminders

✅ **Do:**
- Change default admin password regularly
- Don't share login credentials
- Log out when done
- Review suspicious bookings

❌ **Don't:**
- Leave admin panel open unattended
- Share password in messages
- Use same password for multiple accounts
- Delete important bookings

## 📊 Reports & Analytics (Future)

Currently Available:
- Property count
- Booking status counts
- Admin who called

Coming Soon:
- Booking trends over time
- Most popular properties
- Call success rates
- Follow-up statistics

---

**Need Help?**
1. Check SETUP_GUIDE.md for detailed instructions
2. Review IMPLEMENTATION_SUMMARY.md for technical details
3. Test with sample data to get familiar

**Enjoy managing your luxury properties! 🏠✨**
