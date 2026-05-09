import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { imagesAPI } from "../api";
import ImageCard from "../components/ImageCard";

function DashboardPage() {
  const { user } = useAuth();
  const [recentImages, setRecentImages] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const response = await imagesAPI.getAll("", 1, 6);
        setRecentImages(response.data.images);
        setTotalCount(response.data.images.length);
      } catch (err) {
        console.error("Failed to load images:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  const handleDelete = (deletedId) => {
    setRecentImages((prev) => prev.filter((img) => img.id !== deletedId));
  };

  const firstName = user?.email?.split("@")[0] || "there";

  return (
    <div className="page">
      <div className="dashboard-hero">
        <div>
          <h1 className="dashboard-greeting">Hello, {firstName}! 👋</h1>
          <p className="dashboard-subtitle">Your personal photo library in the cloud.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-number">{totalCount}</span>
            <span className="stat-label">Photos</span>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <Link to="/upload" className="btn btn-primary">📤 Upload Photos</Link>
        <Link to="/gallery" className="btn btn-outline">🖼️ View Gallery</Link>
      </div>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Recent Uploads</h2>
          <Link to="/gallery" className="link">View all →</Link>
        </div>

        {loading ? (
          <div className="image-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        ) : recentImages.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📸</span>
            <p>No photos yet. Upload your first one!</p>
            <Link to="/upload" className="btn btn-primary">Upload Now</Link>
          </div>
        ) : (
          <div className="image-grid">
            {recentImages.map((image) => (
              <ImageCard key={image.id} image={image} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default DashboardPage;