import React, { useState } from "react";
import { imagesAPI } from "../api";

function ImageCard({ image, onDelete }) {
  const [copying, setCopying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const formattedDate = image.created_at
    ? new Date(image.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const handleShare = async () => {
    setCopying(true);
    try {
      const response = await imagesAPI.getShareLink(image.id);
      const shareUrl = response.data.share_url;
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = shareUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      alert("Could not get share link. Please try again.");
    } finally {
      setCopying(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${image.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await imagesAPI.delete(image.id);
      onDelete(image.id);
    } catch (err) {
      alert("Could not delete the image. Please try again.");
      setDeleting(false);
    }
  };

  return (
    <div className={`image-card ${deleting ? "deleting" : ""}`}>
      <div className="image-card-thumb">
        {imgError ? (
          <div className="image-placeholder">🖼️</div>
        ) : (
          <img
            src={image.thumbnail_url || image.image_url}
            alt={image.title}
            className="image-card-img"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}
      </div>
      <div className="image-card-body">
        <p className="image-card-title" title={image.title}>
          {image.title}
        </p>
        {formattedDate && (
          <p className="image-card-date">{formattedDate}</p>
        )}
        <div className="image-card-actions">
          <button
            className={`btn-icon btn-share ${copied ? "copied" : ""}`}
            onClick={handleShare}
            disabled={copying || deleting}
          >
            {copied ? "✅ Copied!" : copying ? "..." : "🔗 Share"}
          </button>
          <button
            className="btn-icon btn-delete"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "..." : "🗑️"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImageCard;