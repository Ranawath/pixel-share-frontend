import React, { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { imagesAPI } from "../api";

function UploadPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState("");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (file) => {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowed.includes(file.type)) {
      return setError("Only JPEG, PNG, GIF, and WebP images are supported.");
    }
    if (file.size > 10 * 1024 * 1024) {
      return setError("File is too large. Maximum size is 10MB.");
    }
    setError("");
    setSelectedFile(file);
    setTitle(file.name.replace(/\.[^.]+$/, ""));
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  }, []); // eslint-disable-line

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return setError("Please select an image first.");
    setUploading(true);
    setError("");
    setSuccess("");
    setProgress(0);

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("title", title || selectedFile.name);

    try {
      await imagesAPI.upload(formData, (percent) => {
        setProgress(percent);
      });
      setSuccess("✅ Image uploaded successfully!");
      setProgress(100);
      setTimeout(() => navigate("/gallery"), 1500);
    } catch (err) {
      const msg = err.response?.data?.error || "Upload failed. Please try again.";
      setError(msg);
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    setTitle("");
    setProgress(0);
    setError("");
    setSuccess("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Upload Photo</h1>
        <p className="page-subtitle">Add photos to your cloud library</p>
      </div>

      <div className="upload-container">
        {!selectedFile ? (
          <div
            className={`drop-zone ${isDragging ? "drag-over" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={(e) => handleFileSelect(e.target.files[0])}
              style={{ display: "none" }}
            />
            <div className="drop-zone-content">
              <span className="drop-icon">{isDragging ? "⬇️" : "📁"}</span>
              <p className="drop-title">
                {isDragging ? "Drop it here!" : "Drag & drop your photo here"}
              </p>
              <p className="drop-subtitle">or click to browse files</p>
              <p className="drop-hint">Supports: JPEG, PNG, GIF, WebP · Max 10MB</p>
            </div>
          </div>
        ) : (
          <div className="upload-form-card">
            <div className="preview-wrapper">
              <img src={preview} alt="Preview" className="image-preview" />
              <button onClick={clearSelection} className="preview-remove">✕</button>
            </div>
            <form onSubmit={handleUpload} className="upload-form">
              <div className="form-group">
                <label htmlFor="title">Photo title</label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your photo a name"
                  maxLength={100}
                />
              </div>
              {uploading && (
                <div className="progress-wrapper">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="progress-label">{progress}%</span>
                </div>
              )}
              {error && <div className="alert alert-error">⚠️ {error}</div>}
              {success && <div className="alert alert-success">{success}</div>}
              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={clearSelection} disabled={uploading}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? "Uploading..." : "Upload Photo 🚀"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadPage;