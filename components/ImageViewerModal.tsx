"use client";

import React from "react";
import { FiX, FiDownload, FiMaximize2 } from "react-icons/fi";
import { formatFileSize } from "@/utils/imageProcessor";

interface ImageViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string | null;
  imageName?: string;
  imageSize?: number;
  imageWidth?: number;
  imageHeight?: number;
}

export const ImageViewerModal: React.FC<ImageViewerModalProps> = ({
  isOpen,
  onClose,
  imageSrc,
  imageName = "Image Preview",
  imageSize,
  imageWidth,
  imageHeight,
}) => {
  if (!isOpen || !imageSrc) return null;

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = imageSrc;
    a.download = imageName || "image.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      {/* Background overlay click */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 max-w-5xl w-full max-h-[92vh] flex flex-col bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 bg-neutral-950/60 text-white">
          <div className="flex items-center gap-3 overflow-hidden">
            <FiMaximize2 className="text-blue-400 shrink-0 text-lg" />
            <div className="truncate">
              <p className="font-medium text-sm text-neutral-200 truncate">{imageName}</p>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                {imageWidth && imageHeight && (
                  <span>{imageWidth} × {imageHeight} px</span>
                )}
                {imageSize && (
                  <span>• {formatFileSize(imageSize)}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg transition-colors cursor-pointer"
              title="Download image"
            >
              <FiDownload className="text-sm" />
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer"
              title="Close modal"
            >
              <FiX className="text-xl" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-6 bg-neutral-950/40 min-h-[300px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={imageName}
            className="max-h-[70vh] w-auto max-w-full object-contain rounded-lg shadow-lg"
          />
        </div>
      </div>
    </div>
  );
};
