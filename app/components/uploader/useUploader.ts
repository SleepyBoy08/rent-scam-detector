"use client";

import { useState, useEffect } from "react";
import { ScamAnalysis } from "../../utils/types/ScamAnalysis";

export function useUploader() {
    const [listingText, setListingText] = useState('');
    const [photos, setPhotos] = useState<File[]>([]);
    const [analysis, setAnalysis] = useState<ScamAnalysis | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dragging, setDragging] = useState(false);

      useEffect(() => {
        const handlePaste = async (e: ClipboardEvent) => {
        const items = e.clipboardData?.items;
        const text = e.clipboardData?.getData("text/plain");

        // 1) Handle pasted images (screenshots, copied images)
        if (items) {
          for (const item of items) {
            if (item.type.startsWith("image/")) {
              const file = item.getAsFile();
              if (file) {
                setPhotos(prev => [...prev, file]);
                return; // stop here if it's an image file
              }
            }
          }
        }

        // 2) Handle pasted URLs
        if (text && text.startsWith("http")) {
          try {
            const res = await fetch(text);
            const blob = await res.blob();

            if (blob.type.startsWith("image/")) {
              const ext = blob.type.split("/")[1] || "jpg";
              const filename =
                text.split("/").pop()?.split("?")[0] || `image.${ext}`;

              const file = new File([blob], filename, { type: blob.type });
              setPhotos(prev => [...prev, file]);
            }
          } catch {
            // ignore CORS failures
          }
        }
      };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
},   []);

    const addFiles = (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const images = Array.from(files).filter(f => f.type.startsWith('image/'));
      if (images.length > 0) {
        setPhotos(prev => [...prev, ...images]);
      }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragging(true);
      };

      const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const { clientX, clientY } = e;

      const isOutside =
        clientX <= rect.left ||
        clientX >= rect.right ||
        clientY <= rect.top ||
        clientY >= rect.bottom;

      if (isOutside) {
        setDragging(false);
      }
    };


    const handleDrop = async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragging(false);

      // Local files
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        addFiles(e.dataTransfer.files);
        return;
      }

      // Web images
      const url =
        e.dataTransfer.getData('text/uri-list') ||
        e.dataTransfer.getData('text/plain');

      if (url && url.startsWith('http')) {
        try {
          const res = await fetch(url);
          const blob = await res.blob();
          if (blob.type.startsWith('image/')) {
            const ext = blob.type.split('/')[1] || 'jpg';
            const filename = url.split('/').pop()?.split('?')[0] || `image.${ext}`;
            const file = new File([blob], filename, { type: blob.type });
            setPhotos(prev => [...prev, file]);
          }
        } catch {
          // ignore CORS failures
        }
      }
    };

    const removePhoto = (index: number) => {
      setPhotos((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      if (!listingText.trim() && photos.length === 0) {
        setError('Please enter listing text or upload photos');
        return;
      }

      setLoading(true);
      setError(null);
      setAnalysis(null);

      try {
        const formData = new FormData();
        formData.append("text", listingText);
        photos.forEach((p) => formData.append("photos", p));

        const response = await fetch('/api/analyze', {
          method: 'POST',
          body: formData,
        });

        const responseData = await response.json();

        if (!response.ok) {
          const errorMessage = responseData.error || responseData.details || 'Failed to analyze listing';
          throw new Error(errorMessage);
        }

        setAnalysis(responseData);
      } catch (err) {
        console.error('Error analyzing listing:', err);
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unexpected error occurred.');
        }
      } finally {
        setLoading(false);
      }
    };

    const scrollToMatch = (index: number) => {
      const el = document.getElementById(`match-${index}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("ring-2", "ring-amber-400");
        setTimeout(() => el.classList.remove("ring-2", "ring-amber-400"), 1200);
      }
    }
return {
    photos,
    setListingText,
    analysis,
    loading,
    error,
    dragging,
    addFiles,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    removePhoto,
    handleSubmit,
    listingText,
    scrollToMatch,
    };
}