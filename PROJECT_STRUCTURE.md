# Estate Luxe Glow - Project Structure Guide

## 📁 Monorepo Organization

After restructuring, the project now uses a clean monorepo architecture with separate frontend and backend directories.

```
estate-luxe-glow/
│
├── 📁 frontend/                    # React/Vite frontend application
│   ├── src/                        # Source code
│   ├── public/                     # Static assets
│   ├── package.json               # Frontend dependencies
│   ├── vite.config.ts             # Vite configuration
│   ├── tsconfig.json              # TypeScript config
│   ├── tailwind.config.ts         # Tailwind CSS config
│   ├── eslint.config.js           # ESLint config
│   └── index.html
│
├── 📁 backend/                     # Node.js/Express backend
│   ├── src/                        # Source code
│   ├── package.json               # Backend dependencies
│   ├── .env                        # Backend environment variables
│   └── node_modules/              # Backend dependencies
│
├── 📁 docs/                        # Documentation
│   ├── API_INTEGRATION_GUIDE.md
│   ├── CODE_ARCHITECTURE_PATTERNS.md
│   ├── DATABASE_SCHEMA_SETUP.md
│   ├── DEPLOYMENT_CHECKLIST.md
│   └── ...70+ more documentation files
│
├── 📁 logs/                        # Development logs (archived)
│
├── 📁 .git/                        # Git repository
│
├── 📄 README.md                    # Main project readme
├── 📄 GETTING_STARTED.md          # Quick start guide
├── 📄 SETUP_GUIDE.md              # Detailed setup instructions
├── 📄 ENVIRONMENT_SETUP.md        # Environment configuration
│
├── 📄 .env                         # Root environment variables
├── 📄 .env.example                # Example environment file
├── 📄 .env.local                  # Local overrides
└── 📄 .gitignore                  # Git ignore rules
```

## 🚀 Quick Start

### Frontend Development
```bash
cd frontend
npm install
npm run dev        # Start dev server on localhost:5173
npm run build      # Build for production
npm run lint       # Run ESLint
npm run test       # Run tests
```

### Backend Development
```bash
cd backend
npm install
npm run dev        # Start dev server (watches for changes)
npm start          # Start production server
npm run init:admin # Initialize admin user
```

## 📦 Technologies

### Frontend Stack
- **React 18.3** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Shadcn/UI** for component library
- **Framer Motion** for animations
- **Recharts** for data visualization
- **React Query** for state management

### Backend Stack
- **Node.js + Express.js**
- **MongoDB Atlas** for database
- **Mongoose** for schema management
- **JWT** for authentication
- **Bcryptjs** for password security
- **Socket.io** for real-time features

## 🔐 Environment Variables

### Frontend (.env)
Located in `frontend/.env`:
```
VITE_API_BASE_URL=http://localhost:3000
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset
```

### Backend (.env)
Located in `backend/.env`:
```
PORT=3000
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## 📚 Documentation

All comprehensive documentation has been organized in the `/docs` folder:
- **API_INTEGRATION_GUIDE.md** - Complete API documentation
- **CODE_ARCHITECTURE_PATTERNS.md** - Architecture patterns and best practices
- **DATABASE_SCHEMA_SETUP.md** - MongoDB schema and models
- **DEPLOYMENT_CHECKLIST.md** - Deployment instructions
- Plus 70+ additional guides for specific features

## ✅ Cleanup Completed

The following unwanted files have been removed:
- ❌ Log files (*.log)
- ❌ Build artifacts (dist/)
- ❌ Duplicate lock files
- ❌ Development artifacts

## 🔄 Project Structure Benefits

1. **Clear Separation**: Frontend and backend are completely independent
2. **Scalability**: Each service can be deployed independently
3. **Maintainability**: Easier to manage dependencies and configurations
4. **Development**: Run frontend and backend in separate terminals
5. **Organization**: All documentation centralized in `/docs`

## 📖 Next Steps

1. Review [GETTING_STARTED.md](GETTING_STARTED.md) for setup instructions
2. Check [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md) for configuration
3. See [docs/API_INTEGRATION_GUIDE.md](docs/API_INTEGRATION_GUIDE.md) for API details
4. Explore [docs/CODE_ARCHITECTURE_PATTERNS.md](docs/CODE_ARCHITECTURE_PATTERNS.md) for patterns

---

**Last Updated**: April 22, 2026
**Project Status**: Production Ready (88/100)
