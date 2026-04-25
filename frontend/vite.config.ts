import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  preview: {
    allowedHosts: ["crm-uw97.onrender.com"],
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
  build: {
    // Enable minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
      },
    },
    // Code splitting configuration for optimal performance
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-query': ['@tanstack/react-query'],
          'vendor-ui': ['lucide-react', 'framer-motion', '@radix-ui/react-dialog'],
          
          // Page chunks for code splitting
          'admin-pages': [
            './src/pages/admin/AdminDashboard.tsx',
            './src/pages/admin/AdminProperties.tsx',
            './src/pages/admin/AdminBookings.tsx',
            './src/pages/admin/AdminDeals.tsx',
            './src/pages/admin/AdminContacts.tsx',
          ],
          'admin-pages-2': [
            './src/pages/admin/AdminVisits.tsx',
            './src/pages/admin/AdminCommissions.tsx',
            './src/pages/admin/AdminAnalytics.tsx',
            './src/pages/admin/AdminImportExport.tsx',
          ],
          'public-pages': [
            './src/pages/Properties.tsx',
            './src/pages/PropertyDetails.tsx',
            './src/pages/CompanySignup.tsx',
          ],
        },
      },
    },
    // Optimize chunk size
    chunkSizeWarningLimit: 500,
    
    // Report compressed size
    reportCompressedSize: true,
    
    // Source maps for debugging
    sourcemap: false,
  },
}));
