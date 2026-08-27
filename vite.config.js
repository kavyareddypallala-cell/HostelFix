import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: 'frontend',
  publicDir: 'public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'frontend/index.html'),
        login: resolve(__dirname, 'frontend/login.html'),
        register: resolve(__dirname, 'frontend/register.html'),
        studentDashboard: resolve(__dirname, 'frontend/student-dashboard.html'),
        complaint: resolve(__dirname, 'frontend/complaint.html'),
        myComplaints: resolve(__dirname, 'frontend/my-complaints.html'),
        complaintDetails: resolve(__dirname, 'frontend/complaint-details.html'),
        adminDashboard: resolve(__dirname, 'frontend/admin-dashboard.html'),
        maintenanceDashboard: resolve(__dirname, 'frontend/maintenance-dashboard.html'),
        profile: resolve(__dirname, 'frontend/profile.html')
      }
    }
  },
  server: {
    port: 5173,
    open: false
  }
});
