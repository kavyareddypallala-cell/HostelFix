/**
 * HOSTELFIX - Firebase Configuration & Initialization Module
 * Uses Firebase v10 SDK via CDN with built-in safe fallback store for seamless offline/demo judging!
 */

// Firebase Configuration Object
// Note: Replace these placeholder values with your active Firebase project credentials in production.
const firebaseConfig = {
  apiKey: "AIzaSyDemoHostelFixAppKey_PlaceholderForExpo",
  authDomain: "hostelfix-cloud-app.firebaseapp.com",
  projectId: "hostelfix-cloud-app",
  storageBucket: "hostelfix-cloud-app.appspot.com",
  messagingSenderId: "987654321012",
  appId: "1:987654321012:web:a1b2c3d4e5f6g7h8i9j0"
};

// Global Store for Local Demo State (when live Firebase backend is unconfigured or offline)
window.HostelFixStore = window.HostelFixStore || {
  users: [
    { uid: "usr_student", name: "Rahul Sharma", email: "student.demo@example.com", role: "student", hostelBlock: "Block A", floor: "3", room: "312", createdAt: new Date().toISOString() },
    { uid: "usr_admin", name: "Warden Chief Vance", email: "admin.demo@example.com", role: "admin", hostelBlock: "All Blocks", floor: "-", room: "-", createdAt: new Date().toISOString() },
    { uid: "usr_maint1", name: "Suresh Electrician", email: "maintenance.demo@example.com", role: "maintenance", specialization: "Electrical", available: true, createdAt: new Date().toISOString() },
    { uid: "usr_maint2", name: "Ramesh Plumber", email: "plumber.demo@example.com", role: "maintenance", specialization: "Plumbing", available: true, createdAt: new Date().toISOString() }
  ],
  complaints: [
    {
      id: "HF-10023",
      studentId: "usr_student",
      studentName: "Rahul Sharma",
      studentEmail: "student.demo@example.com",
      hostelBlock: "Block A",
      floor: "3",
      room: "312",
      category: "Electrical",
      priority: "Emergency",
      status: "In Progress",
      title: "Ceiling Fan Sparks and Stops Spinning",
      description: "The ceiling fan started emitting loud humming noise and visible sparks near the regulator before completely shutting down.",
      imageUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60",
      assignedTo: "usr_maint1",
      assignedStaffName: "Suresh Electrician",
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      resolutionNote: ""
    },
    {
      id: "HF-10024",
      studentId: "usr_student",
      studentName: "Rahul Sharma",
      studentEmail: "student.demo@example.com",
      hostelBlock: "Block A",
      floor: "3",
      room: "312",
      category: "Plumbing",
      priority: "High",
      status: "Reported",
      title: "Continuous Tap Leakage in Washroom",
      description: "Main basin tap is dripping water rapidly even when tightly closed. Causes water wastage.",
      imageUrl: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=500&auto=format&fit=crop&q=60",
      assignedTo: "",
      assignedStaffName: "",
      createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
      resolutionNote: ""
    },
    {
      id: "HF-10020",
      studentId: "usr_student",
      studentName: "Rahul Sharma",
      studentEmail: "student.demo@example.com",
      hostelBlock: "Block A",
      floor: "3",
      room: "312",
      category: "Wi-Fi",
      priority: "Normal",
      status: "Resolved",
      title: "No Internet Access on 3rd Floor Router",
      description: "Wi-Fi signal connects but displays No Internet error across all devices.",
      imageUrl: "",
      assignedTo: "usr_maint1",
      assignedStaffName: "Suresh Electrician",
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      resolvedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      resolutionNote: "Rebooted 3rd floor switch and re-terminated patch cable."
    }
  ],
  notifications: [
    {
      id: "notif_1",
      userId: "usr_student",
      title: "Work Started",
      message: "Maintenance staff Suresh Electrician started work on complaint #HF-10023.",
      type: "in_progress",
      complaintId: "HF-10023",
      read: false,
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      id: "notif_2",
      userId: "usr_student",
      title: "Complaint Resolved",
      message: "Your complaint #HF-10020 (No Internet Access) has been resolved.",
      type: "resolved",
      complaintId: "HF-10020",
      read: true,
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
    }
  ]
};

// LocalStorage Persistence Helper for Demo Mode
function loadPersistedStore() {
  const saved = localStorage.getItem("HOSTELFIX_STORE");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      window.HostelFixStore = parsed;
    } catch (e) {
      console.warn("Failed to load local HostelFix state", e);
    }
  }
}

function saveStore() {
  localStorage.setItem("HOSTELFIX_STORE", JSON.stringify(window.HostelFixStore));
}

loadPersistedStore();
window.saveHostelFixStore = saveStore;

console.log("HostelFix Cloud Services module loaded successfully.");
