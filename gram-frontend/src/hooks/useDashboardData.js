import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export const useDashboardData = (refreshInterval = 0) => {
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pendingComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0,
    activeRequests: 0,
    resolvedToday: 0,
    avgResponseTime: "0h",
    pendingIssues: 0
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const formatTimeAgo = useCallback((dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      return "Just now";
    }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    try {
      setError(null);
      const complaintsRes = await axios.get("/api/complaints");
      const complaints = complaintsRes.data;
      
      // Calculate comprehensive stats from all complaints
      const total = complaints.length;
      const pending = complaints.filter(c => c.status === "Pending").length;
      const inProgress = complaints.filter(c => c.status === "In Progress").length;
      const resolved = complaints.filter(c => c.status === "Resolved").length;
      
      // Calculate resolved today
      const today = new Date().toDateString();
      const resolvedToday = complaints.filter(c => 
        c.status === "Resolved" && 
        new Date(c.updatedAt || c.createdAt).toDateString() === today
      ).length;
      
      // Active requests = pending + in progress
      const activeRequests = pending + inProgress;
      
      // Calculate realistic average response time
      const resolvedComplaints = complaints.filter(c => c.status === "Resolved");
      let avgResponseHours = 0;
      
      if (resolvedComplaints.length > 0) {
        const totalResponseTime = resolvedComplaints.reduce((sum, complaint) => {
          const created = new Date(complaint.createdAt);
          const updated = new Date(complaint.updatedAt || complaint.createdAt);
          const diffHours = (updated - created) / (1000 * 60 * 60);
          return sum + Math.max(diffHours, 0.5); // Minimum 0.5 hours
        }, 0);
        avgResponseHours = Math.round((totalResponseTime / resolvedComplaints.length) * 10) / 10;
      }
      
      // Set unified stats
      setStats({
        total,
        pending,
        inProgress,
        resolved,
        resolvedToday,
        activeRequests,
        avgResponseTime: `${avgResponseHours}h`,
        pendingIssues: pending
      });
      
      // Get recent issues (latest 3 complaints)
      const sortedComplaints = complaints
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      
      setRecentIssues(sortedComplaints.map(complaint => ({
        id: complaint.complaintId,
        title: `${complaint.category} issue in ${complaint.location}`,
        reporter: complaint.name || "Anonymous",
        time: formatTimeAgo(complaint.createdAt),
        category: complaint.category,
        status: complaint.status
      })));
      
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [formatTimeAgo]);

  useEffect(() => {
    fetchDashboardData();
    
    if (refreshInterval > 0) {
      const interval = setInterval(fetchDashboardData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [refreshInterval, fetchDashboardData]);

  return {
    stats,
    recentIssues,
    loading,
    error,
    refreshData: fetchDashboardData
  };
};
