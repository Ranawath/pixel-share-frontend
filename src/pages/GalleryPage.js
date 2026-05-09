import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { imagesAPI } from "../api";
import ImageCard from "../components/ImageCard";

function GalleryPage() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const LIMIT = 12;

  const fetchImages = useCallback(async (search, pageNum, append = false) => {
    try {
      setLoading(true);
      const response = await imagesAPI.getAll(search, pageNum, LIMIT);
      const newImages = response.data.images;
      if (append) {
        setImages((prev) => [...prev, ...newImages]);
      } else {
        setImages(newImages);
      }
      setHasMore(newImages.length === LIMIT);
    } catch (err) {
      console.error("Failed to fetch images:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    fetchImages(searchTerm, 1, false);
  }, [searchTerm, fetchImages]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchImages(searchTerm, nextPage, true);
  };

  const handleDelete = (deletedId) => {
    setImages((prev) => prev.filter((img) => img.id !== deletedId));
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Gallery</h1>
          <p className="page-subtitle">
            {images.length > 0 ? `${images.length} photo${images.length !== 1 ? "s" : ""}` : "Your photo collection"}
          </p>
        </div>
        <Link to="/upload" className="btn btn-primary">📤 Upload</Link>
      </div>

      <div className="search-bar-wrapper">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search photos by name..."
            className="search-input"
          />
          {searchInput && (
            <button className="search-clear" onClick={() => setSearchInput("")}>✕</button>
          )}
        </div>
      </div>

      {loading && images.length === 0 ? (
        <div className="image-grid">
          {[...Array(LIMIT)].map((_, i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="empty-state">
          {searchTerm ? (
            <>
              <span className="empty-icon">🔍</span>
              <p>No photos match "<strong>{searchTerm}</strong>"</p>
              <button className="btn btn-outline" onClick={() => setSearchInput("")}>
                Clear Search
              </button>
            </>
          ) : (
            <>
              <span className="empty-icon">📸</span>
              <p>You haven't uploaded any photos yet.</p>
              <Link to="/upload" className="btn btn-primary">Upload Your First Photo</Link>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="image-grid">
            {images.map((image) => (
              <ImageCard key={image.id} image={image} onDelete={handleDelete} />
            ))}
          </div>
          {hasMore && (
            <div className="load-more">
              <button className="btn btn-outline" onClick={loadMore} disabled={loading}>
                {loading ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default GalleryPage;