// Mock dataset for server-side API responses
const sampleComplaints = [
  { id: "HF-10023", category: "Electrical", status: "In Progress", priority: "Emergency", hostelBlock: "Block A", room: "312" },
  { id: "HF-10024", category: "Plumbing", status: "Reported", priority: "High", hostelBlock: "Block A", room: "312" },
  { id: "HF-10020", category: "Wi-Fi", status: "Resolved", priority: "Normal", hostelBlock: "Block A", room: "312" }
];

export const getComplaintsSummary = (req, res) => {
  const total = sampleComplaints.length;
  const inProgress = sampleComplaints.filter(c => c.status === "In Progress").length;
  const resolved = sampleComplaints.filter(c => c.status === "Resolved").length;

  res.status(200).json({
    status: "success",
    data: {
      total,
      inProgress,
      resolved,
      complaints: sampleComplaints
    }
  });
};
