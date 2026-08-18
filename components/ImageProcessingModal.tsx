"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  FiX,
  FiRotateCw,
  FiSliders,
  FiCheck,
  FiRefreshCw,
  FiEye,
  FiSun,
  FiLayers,
} from "react-icons/fi";
import { LuFlipHorizontal2, LuFlipVertical2 } from "react-icons/lu";
import { ImageAttachment, ImageProcessingOptions } from "@/types/chat";
import { processImage, formatFileSize, defaultProcessingOptions } from "@/utils/imageProcessor";

interface ImageProcessingModalProps {
  isOpen: boolean;
  onClose: () => void;
  attachment: ImageAttachment | null;
  onApply: (updated: ImageAttachment) => void;
}

export const ImageProcessingModal: React.FC<ImageProcessingModalProps> = ({
  isOpen,
  onClose,
  attachment,
  onApply,
}) => {
  const [options, setOptions] = useState<ImageProcessingOptions>(defaultProcessingOptions);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [processedMeta, setProcessedMeta] = useState<{ width: number; height: number; size: number }>({
    width: 0,
    height: 0,
    size: 0,
  });
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showOriginal, setShowOriginal] = useState<boolean>(false);
  const processingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize or reset options when attachment opens
  useEffect(() => {
    if (attachment && isOpen) {
      const initialOptions: ImageProcessingOptions = {
        ...defaultProcessingOptions,
        brightness: attachment.filters?.brightness ?? 0,
        contrast: attachment.filters?.contrast ?? 0,
        grayscale: attachment.filters?.grayscale ?? false,
        sepia: attachment.filters?.sepia ?? false,
        invert: attachment.filters?.invert ?? false,
        rotation: attachment.filters?.rotation ?? 0,
        flipH: attachment.filters?.flipH ?? false,
        flipV: attachment.filters?.flipV ?? false,
      };
      setOptions(initialOptions);
      setPreviewUrl(attachment.dataUrl);
      setProcessedMeta({
        width: attachment.width || 0,
        height: attachment.height || 0,
        size: attachment.size,
      });
    }
  }, [attachment, isOpen]);

  // Debounced real-time preview computation
  const updatePreview = useCallback((currentOpts: ImageProcessingOptions) => {
    if (!attachment?.originalDataUrl && !attachment?.dataUrl) return;
    const baseSrc = attachment.originalDataUrl || attachment.dataUrl;

    if (processingTimeoutRef.current) {
      clearTimeout(processingTimeoutRef.current);
    }

    setIsProcessing(true);
    processingTimeoutRef.current = setTimeout(async () => {
      try {
        const result = await processImage(baseSrc, currentOpts);
        setPreviewUrl(result.dataUrl);
        setProcessedMeta({
          width: result.width,
          height: result.height,
          size: result.size,
        });
      } catch (err) {
        console.error("Image processing error:", err);
      } finally {
        setIsProcessing(false);
      }
    }, 80);
  }, [attachment]);

  const handleOptionChange = (newOpts: Partial<ImageProcessingOptions>) => {
    setOptions((prev) => {
      const updated = { ...prev, ...newOpts };
      updatePreview(updated);
      return updated;
    });
  };

  const handleRotate = () => {
    const nextRotation = (options.rotation + 90) % 360;
    handleOptionChange({ rotation: nextRotation });
  };

  const handleFlipH = () => {
    handleOptionChange({ flipH: !options.flipH });
  };

  const handleFlipV = () => {
    handleOptionChange({ flipV: !options.flipV });
  };

  const handleReset = () => {
    const reset = { ...defaultProcessingOptions };
    setOptions(reset);
    updatePreview(reset);
  };

  const handleSave = () => {
    if (!attachment) return;
    onApply({
      ...attachment,
      dataUrl: previewUrl,
      size: processedMeta.size,
      width: processedMeta.width,
      height: processedMeta.height,
      filters: {
        brightness: options.brightness,
        contrast: options.contrast,
        grayscale: options.grayscale,
        sepia: options.sepia,
        invert: options.invert,
        rotation: options.rotation,
        flipH: options.flipH,
        flipV: options.flipV,
      },
    });
    onClose();
  };

  if (!isOpen || !attachment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="relative z-10 max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <FiSliders className="text-lg" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-slate-100">Image Studio & Filter Tools</h3>
              <p className="text-xs text-slate-400">Adjust, rotate, enhance, and optimize before sending</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto min-h-0">
          {/* Left Canvas Preview (7 cols) */}
          <div className="lg:col-span-7 bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-6 relative select-none min-h-[280px]">
            <div className="relative max-h-[50vh] max-w-full flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={showOriginal ? (attachment.originalDataUrl || attachment.dataUrl) : (previewUrl || attachment.dataUrl)}
                alt="Preview"
                className="max-h-[48vh] w-auto max-w-full object-contain rounded-lg border border-slate-800 shadow-xl"
              />
              {isProcessing && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center rounded-lg">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 text-blue-400 rounded-full text-xs font-mono border border-blue-500/30">
                    <FiRefreshCw className="animate-spin text-sm" />
                    <span>Processing...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Hold to compare original button */}
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onMouseDown={() => setShowOriginal(true)}
                onMouseUp={() => setShowOriginal(false)}
                onTouchStart={() => setShowOriginal(true)}
                onTouchEnd={() => setShowOriginal(false)}
                className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-full transition-colors cursor-pointer"
              >
                <FiEye className="text-xs" />
                <span>Hold to view original</span>
              </button>
              <div className="text-xs font-mono text-slate-500">
                {processedMeta.width}×{processedMeta.height} • {formatFileSize(processedMeta.size || attachment.size)}
              </div>
            </div>
          </div>

          {/* Right Controls Panel (5 cols) */}
          <div className="lg:col-span-5 p-5 bg-slate-900 flex flex-col gap-5 border-t lg:border-t-0 lg:border-l border-slate-800 overflow-y-auto">
            {/* Quick Transform tools */}
            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2.5">
                Transform & Orientation
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="flex flex-col items-center justify-center gap-1 py-2 px-3 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 rounded-xl text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                >
                  <FiRotateCw className="text-sm text-blue-400" />
                  <span>Rotate 90°</span>
                  {options.rotation > 0 && (
                    <span className="text-[10px] text-blue-400 font-mono">({options.rotation}°)</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleFlipH}
                  className={`flex flex-col items-center justify-center gap-1 py-2 px-3 border rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    options.flipH
                      ? "bg-blue-600/20 border-blue-500 text-blue-300"
                      : "bg-slate-800/80 hover:bg-slate-700/80 border-slate-700/60 text-slate-200"
                  }`}
                >
                  <LuFlipHorizontal2 className="text-sm text-blue-400" />
                  <span>Flip X</span>
                </button>

                <button
                  type="button"
                  onClick={handleFlipV}
                  className={`flex flex-col items-center justify-center gap-1 py-2 px-3 border rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    options.flipV
                      ? "bg-blue-600/20 border-blue-500 text-blue-300"
                      : "bg-slate-800/80 hover:bg-slate-700/80 border-slate-700/60 text-slate-200"
                  }`}
                >
                  <LuFlipVertical2 className="text-sm text-blue-400" />
                  <span>Flip Y</span>
                </button>
              </div>
            </div>

            {/* Quick Filter Presets */}
            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2.5">
                Style Presets
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleOptionChange({
                      grayscale: false,
                      sepia: false,
                      invert: false,
                    })
                  }
                  className={`py-1.5 px-2 text-xs rounded-lg font-medium border text-center transition-colors cursor-pointer ${
                    !options.grayscale && !options.sepia && !options.invert
                      ? "bg-blue-600/30 border-blue-500 text-blue-200"
                      : "bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white"
                  }`}
                >
                  Normal
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleOptionChange({
                      grayscale: true,
                      sepia: false,
                      invert: false,
                    })
                  }
                  className={`py-1.5 px-2 text-xs rounded-lg font-medium border text-center transition-colors cursor-pointer ${
                    options.grayscale
                      ? "bg-blue-600/30 border-blue-500 text-blue-200"
                      : "bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white"
                  }`}
                >
                  B & W
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleOptionChange({
                      sepia: true,
                      grayscale: false,
                      invert: false,
                    })
                  }
                  className={`py-1.5 px-2 text-xs rounded-lg font-medium border text-center transition-colors cursor-pointer ${
                    options.sepia
                      ? "bg-blue-600/30 border-blue-500 text-blue-200"
                      : "bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white"
                  }`}
                >
                  Sepia
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleOptionChange({
                      invert: true,
                      grayscale: false,
                      sepia: false,
                    })
                  }
                  className={`py-1.5 px-2 text-xs rounded-lg font-medium border text-center transition-colors cursor-pointer ${
                    options.invert
                      ? "bg-blue-600/30 border-blue-500 text-blue-200"
                      : "bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white"
                  }`}
                >
                  Invert
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleOptionChange({
                      contrast: 40,
                      brightness: 5,
                      grayscale: false,
                      sepia: false,
                      invert: false,
                    })
                  }
                  className={`py-1.5 px-2 text-xs rounded-lg font-medium border text-center transition-colors cursor-pointer ${
                    options.contrast === 40
                      ? "bg-blue-600/30 border-blue-500 text-blue-200"
                      : "bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white"
                  }`}
                >
                  High Pop
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleOptionChange({
                      brightness: 25,
                      contrast: 10,
                      grayscale: false,
                      sepia: false,
                      invert: false,
                    })
                  }
                  className={`py-1.5 px-2 text-xs rounded-lg font-medium border text-center transition-colors cursor-pointer ${
                    options.brightness === 25
                      ? "bg-blue-600/30 border-blue-500 text-blue-200"
                      : "bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-white"
                  }`}
                >
                  Brighten
                </button>
              </div>
            </div>

            {/* Brightness & Contrast Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                    <FiSun className="text-amber-400" /> Brightness
                  </span>
                  <span className="font-mono text-slate-400">{options.brightness > 0 ? `+${options.brightness}` : options.brightness}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={options.brightness}
                  onChange={(e) => handleOptionChange({ brightness: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                    <FiLayers className="text-cyan-400" /> Contrast
                  </span>
                  <span className="font-mono text-slate-400">{options.contrast > 0 ? `+${options.contrast}` : options.contrast}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={options.contrast}
                  onChange={(e) => handleOptionChange({ contrast: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1 text-xs">
                  <span className="text-slate-300 font-medium">JPEG Quality / Compression</span>
                  <span className="font-mono text-slate-400">{Math.round((options.quality ?? 0.92) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={Math.round((options.quality ?? 0.92) * 100)}
                  onChange={(e) => handleOptionChange({ quality: parseInt(e.target.value) / 100 })}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/80">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <FiRefreshCw className="text-xs" />
            <span>Reset All</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <FiCheck className="text-sm" />
              <span>Apply Changes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
