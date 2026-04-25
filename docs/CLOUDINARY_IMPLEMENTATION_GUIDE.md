# 🖼️ Cloudinary Image Upload Implementation Guide

## Overview

This document provides step-by-step instructions for setting up and using Cloudinary image upload functionality in the Real Estate CRM.

---

## ✅ What's Been Implemented

### Backend Components

1. **Cloudinary Configuration** (`backend/src/config/cloudinary.js`)
   - Initializes Cloudinary with environment variables
   - Validates configuration on startup

2. **Upload Middleware** (`backend/src/middleware/uploadMiddleware.js`)
   - Multer integration with Cloudinary storage
   - File validation (images only)
   - Size limits: 5MB per file, max 10 files
   - Auto-transformation: 1200x800 dimensions, auto quality
   - Error handling for upload failures

3. **Property Controller Updates** (`backend/src/controllers/propertyController.js`)
   - `createProperty()` - Creates properties with image uploads
   - `uploadPropertyImages()` - Adds images to existing properties
   - `deletePropertyImage()` - Removes specific images

4. **Property Routes** (`backend/src/routes/propertyRoutes.js`)
   - `POST /api/properties` - Create with images
   - `POST /api/properties/:id/images` - Upload more images
   - `DELETE /api/properties/:id/images/:imageUrl` - Delete specific image

### Frontend Components

1. **AdminProperties Form** (`src/pages/AdminProperties.tsx`)
   - File input with drag-and-drop support
   - Image preview grid with remove option
   - File validation (type & size)
   - Upload progress indication
   - Property card with image thumbnail
   - Image count badge

### Database

1. **Property Model** (`backend/src/models/Property.js`)
   - `images: [String]` field already exists
   - Stores Cloudinary URLs

---

## 🚀 Setup Instructions

### Step 1: Create Free Cloudinary Account

1. Go to [https://cloudinary.com/users/register/free](https://cloudinary.com/users/register/free)
2. Sign up with email/GitHub
3. Verify email
4. Log in to dashboard

### Step 2: Get Cloudinary Credentials

1. Go to **Dashboard** (after login)
2. Look for **Environment variable**
3. Copy three values:
   - `CLOUDINARY_CLOUD_NAME` - e.g., "dxxxxx" or "your-cloud-name"
   - `CLOUDINARY_API_KEY` - numeric key
   - `CLOUDINARY_API_SECRET` - secret key

### Step 3: Update Backend Environment

Edit `backend/.env`:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**⚠️ WARNING:** Never commit `.env` to Git. Keep credentials private.

### Step 4: Restart Backend Server

```bash
cd backend
npm run dev
```

### Step 5: Test Upload in Admin Panel

1. Navigate to Admin > Properties
2. Click "Add Property"
3. Fill in property details
4. Click in the image upload area
5. Select JPEG/PNG/GIF/WebP images (max 5MB each)
6. Click "Add Property"
7. Check Cloudinary dashboard to verify upload

---

## 📋 API Endpoints

### Create Property with Images

```
POST /api/properties
Content-Type: multipart/form-data

Params:
- title (string, required)
- type (string, required) - House|Land|Apartment|Commercial
- price (string, required)
- location (string, required)
- bedrooms (number)
- bathrooms (number)
- sqft (string, required)
- description (string, required)
- phone (string, required)
- area (string)
- status (string) - Available|Sold|Pending
- features (JSON array, optional)
- images (file array) - Max 10 files, 5MB each

Response:
{
  "_id": "...",
  "title": "...",
  "images": [
    "https://res.cloudinary.com/...",
    "https://res.cloudinary.com/..."
  ],
  // ... other fields
}
```

### Upload Images to Existing Property

```
POST /api/properties/:id/images
Content-Type: multipart/form-data

Params:
- images (file array) - Max 10 files, 5MB each

Response:
{
  "_id": "...",
  "images": [
    "https://res.cloudinary.com/... (existing)",
    "https://res.cloudinary.com/... (new)"
  ],
  // ... other fields
}
```

### Delete Specific Image

```
DELETE /api/properties/:id/images/:imageUrl

Note: :imageUrl should be URL-encoded

Response:
{
  "_id": "...",
  "images": [
    "https://res.cloudinary.com/... (remaining)"
  ],
  // ... other fields
}
```

---

## 🎨 Frontend Usage

### Add Property with Images

```typescript
const formData = new FormData();
formData.append('title', 'Beautiful House');
formData.append('type', 'House');
formData.append('price', '$250,000');
formData.append('location', 'Downtown');
// ... other fields

// Add images
const files = document.querySelector('input[type="file"]').files;
files.forEach(file => {
  formData.append('images', file);
});

// Send request
const response = await fetch('/api/properties', {
  method: 'POST',
  body: formData,
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Display Images

```typescript
property.images?.map((url, index) => (
  <img key={index} src={url} alt="Property" />
))
```

---

## ⚙️ Configuration Options

### Upload Limits

Edit `backend/src/middleware/uploadMiddleware.js`:

```javascript
limits: {
  fileSize: 5 * 1024 * 1024, // Change 5 to desired MB
}

uploadPropertyImages = upload.array('images', 10); // Change 10 to max files
```

### Image Transformations

Edit `backend/src/middleware/uploadMiddleware.js`:

```javascript
transformation: [
  {
    width: 1200,  // Image width
    height: 800,  // Image height
    crop: 'fill', // fill | crop | scale
    gravity: 'auto', // auto | north | south | east | west logic
    quality: 'auto', // auto | 80 | 90 etc
  },
]
```

### Allowed File Types

Edit `backend/src/middleware/uploadMiddleware.js`:

```javascript
allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp']
```

---

## 🔒 Security Features

✅ **File Type Validation**
- Only image MIME types accepted
- Server-side validation mandatory

✅ **File Size Limits**
- 5MB per image (configurable)
- 10 images per request maximum

✅ **Multi-Tenant Isolation**
- Company access verification on all endpoints
- Properties only visible to company members

✅ **Authentication Required**
- JWT token validation required
- Admin-only endpoints (except GET)

✅ **Cloudinary Security**
- API credentials stored in environment variables
- Never exposed in frontend
- Transformations applied server-side

---

## 🐛 Troubleshooting

### "Cloudinary not configured" Warning

**Solution:** Add environment variables to `.env`:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Upload Fails with 400 Error

**Possible causes:**
- File type not supported (use JPEG/PNG/GIF/WebP)
- File size > 5MB
- Too many files (> 10)

**Solution:** Check file type and size before uploading

### Images Not Displaying

**Possible causes:**
- CORS issue with Cloudinary URLs
- Firewall blocking Cloudinary domain
- Image URL expired

**Solution:** 
1. Check browser console for CORS errors
2. Verify Cloudinary URLs are accessible
3. Check Cloudinary dashboard for failed uploads

### "Access denied" on Update

**Cause:** User trying to upload to property from different company

**Solution:** Verify property belongs to your company

---

## 📊 Usage Examples

### Admin Flow

1. **Create Property**
   - Admin clicks "Add Property"
   - Fills property details
   - Selects 2-5 property images
   - Clicks "Add Property"
   - Images uploaded to Cloudinary
   - URLs stored in MongoDB
   - Property appears in list with thumbnail

2. **Add More Images**
   - Admin clicks "Edit" on property
   - Selects additional images
   - Clicks "Update Property"
   - New images appended to existing

3. **Remove Image**
   - In edit form, hover over image
   - Click X button
   - Image removed from property

### Display in UI

```typescript
// Property Card with Image
<div>
  {property.images?.[0] && (
    <img src={property.images[0]} alt={property.title} />
  )}
  <h3>{property.title}</h3>
  <span>{property.images?.length || 0} images</span>
</div>
```

---

## 📈 Scaling Recommendations

### Cloudinary Free Plan Limits

- **Storage:** 25 GB total
- **Bandwidth:** 25 GB/month
- **Transformations:** Unlimited
- **API Calls:** 500,000/month

### When to Upgrade

- Using > 15 GB storage
- More than 500k API calls/month
- Need advanced transformations
- Require priority support

### Optimization Tips

1. **Use webhooks** for async processing
2. **Cache images** on frontend
3. **Lazy load** images below fold
4. **Use responsive images** with srcset
5. **Apply transformations** before delivery

---

## 📚 Resources

- **Cloudinary Docs:** https://cloudinary.com/documentation
- **Multer Docs:** https://github.com/expressjs/multer
- **Multer Cloudinary:** https://github.com/lodthe/multer-storage-cloudinary

---

## ✨ Next Steps

1. ✅ Install packages (DONE)
2. ✅ Configure Cloudinary (DONE)
3. ✅ Update backend (DONE)
4. ✅ Update frontend (DONE)
5. 👉 Get Cloudinary credentials
6. 👉 Update .env file
7. 👉 Restart backend
8. 👉 Test upload in admin panel
9. 👉 Deploy to production

---

## 🎯 Features NOT Included (Optional Add-ons)

- Image cropping before upload
- Multiple file upload with progress bar
- Image optimization/compression
- AI-powered property suggestions
- Image-based search
- Video upload support
- Bulk image upload

---

## 📝 Version Information

- **Created:** April 8, 2026
- **Cloudinary Free Plan:** Supported
- **Backend:** Node.js + Express + MongoDB
- **Frontend:** React + TypeScript + Tailwind CSS
- **Storage:** Cloudinary (Cloud-based)

