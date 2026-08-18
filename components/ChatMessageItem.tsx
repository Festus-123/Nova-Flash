"use client";

import React, { useState } from "react";
import {
  FiCopy,
  FiCheck,
  FiShare2,
  FiRotateCw,
  FiMaximize2,
  FiAlertCircle,
  FiRefreshCw,
  FiUser,
  FiSliders,
} from "react-icons/fi";
import { FaRobot } from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChatMessage, ImageAttachment } from "@/types/chat";
import { formatFileSize } from "@/utils/imageProcessor";

interface ChatMessageItemProps {
  message: ChatMessage;
  onRetry?: () => void;
  onPreviewImage: (attachment: ImageAttachment) => void;
  onEditImage?: (attachment: ImageAttachment) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onRetry,
  onPreviewImage,
  onEditImage,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const isUser = message.role === "user";

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy text:", e);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "AI Response",
          text: message.content,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    } else {
      handleCopyText();
    }
  };

  const formatTime = (timestamp: number) => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    }).format(new Date(timestamp));
  };

  return (
    <div
      className={`group w-full py-4 px-3 sm:px-6 transition-colors ${
        isUser
          ? "bg-transparent flex justify-end"
          : "bg-slate-50/80 dark:bg-slate-900/40 border-y border-slate-200/60 dark:border-slate-800/40 flex justify-start"
      }`}
    >
      <div
        className={`max-w-3xl w-full flex gap-3 sm:gap-4 ${
          isUser ? "flex-row-reverse" : "flex-row"
        }`}
      >
        {/* Avatar */}
        <div
          className={`shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sm shadow-sm ${
            isUser
              ? "bg-gradient-to-tr from-blue-600 to-indigo-600 text-white"
              : "bg-gradient-to-tr from-teal-500 via-emerald-600 to-cyan-600 text-white"
          }`}
        >
          {isUser ? <FiUser className="text-sm" /> : <FaRobot className="text-sm" />}
        </div>

        {/* Content Container */}
        <div
          className={`flex flex-col min-w-0 max-w-[85%] sm:max-w-[88%] ${
            isUser ? "items-end" : "items-start"
          }`}
        >
          {/* Header Info */}
          <div className="flex items-center gap-2 mb-1.5 px-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {isUser ? "You" : "Nova AI"}
            </span>
            <span>•</span>
            <span>{formatTime(message.timestamp)}</span>
          </div>

          {/* Attached Image (if any) */}
          {message.image && (
            <div className="mb-3 group/img relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-950/20 shadow-md max-w-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={message.image.dataUrl}
                alt={message.image.name || "Attached"}
                className="max-h-60 w-auto object-cover rounded-xl cursor-pointer hover:opacity-95 transition-opacity"
                onClick={() => message.image && onPreviewImage(message.image)}
              />

              {/* Hover overlay actions */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                <button
                  type="button"
                  onClick={() => message.image && onPreviewImage(message.image)}
                  className="p-2 rounded-lg bg-slate-900/90 text-white hover:bg-slate-800 text-xs flex items-center gap-1.5 cursor-pointer shadow"
                  title="View full image"
                >
                  <FiMaximize2 className="text-sm" />
                  <span>Preview</span>
                </button>
                {onEditImage && (
                  <button
                    type="button"
                    onClick={() => message.image && onEditImage(message.image)}
                    className="p-2 rounded-lg bg-blue-600/90 text-white hover:bg-blue-500 text-xs flex items-center gap-1.5 cursor-pointer shadow"
                    title="Process / Filter Image"
                  >
                    <FiSliders className="text-sm" />
                    <span>Process</span>
                  </button>
                )}
              </div>

              {/* Image info tag */}
              <div className="absolute bottom-1 left-1 px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono flex items-center gap-1">
                <span>{message.image.width && message.image.height ? `${message.image.width}×${message.image.height}` : ""}</span>
                <span>• {formatFileSize(message.image.size)}</span>
              </div>
            </div>
          )}

          {/* Message Text Bubble / Markdown */}
          {isUser ? (
            <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm sm:text-[15px] leading-relaxed shadow-sm whitespace-pre-wrap break-words">
              {message.content}
            </div>
          ) : (
            <div className="w-full text-slate-800 dark:text-slate-100 text-sm sm:text-[15px] leading-relaxed">
              {message.isError ? (
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-800 dark:text-red-300 flex flex-col gap-2">
                  <div className="flex items-center gap-2 font-medium">
                    <FiAlertCircle className="text-red-500 text-base" />
                    <span>Failed to get response</span>
                  </div>
                  <p className="text-xs text-red-700 dark:text-red-400 font-mono">
                    {message.content}
                  </p>
                  {onRetry && (
                    <button
                      onClick={onRetry}
                      className="self-start flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer mt-1"
                    >
                      <FiRefreshCw className="text-xs" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="prose prose-slate dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent prose-pre:border-none">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ children }) => (
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-4 mb-3">
                          {children}
                        </h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mt-4 mb-2">
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-200 mt-3 mb-2">
                          {children}
                        </h3>
                      ),
                      p: ({ children }) => (
                        <p className="text-slate-800 dark:text-slate-200 mb-3 leading-relaxed">
                          {children}
                        </p>
                      ),
                      ul: ({ children }) => (
                        <ul className="my-3 ml-5 space-y-1 list-disc text-slate-800 dark:text-slate-200">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="my-3 ml-5 space-y-1 list-decimal text-slate-800 dark:text-slate-200">
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => (
                        <li className="pl-1 text-slate-800 dark:text-slate-200">{children}</li>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="border-l-4 border-blue-500 pl-4 py-1 my-3 italic text-slate-600 dark:text-slate-400 bg-blue-50/40 dark:bg-blue-950/20 rounded-r-lg">
                          {children}
                        </blockquote>
                      ),
                      hr: () => <hr className="my-6 border-slate-200 dark:border-slate-800" />,
                      code({ className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || "");
                        const isInline = !match && !String(children).includes("\n");

                        if (isInline) {
                          return (
                            <code
                              className="px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800 text-slate-800 dark:text-cyan-300 font-mono text-xs sm:text-[13px] font-medium"
                              {...props}
                            >
                              {children}
                            </code>
                          );
                        }

                        const codeString = String(children).replace(/\n$/, "");
                        const language = match ? match[1] : "text";

                        return (
                          <div className="my-4 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 shadow-md">
                            <div className="flex items-center justify-between px-4 py-2 bg-slate-950/80 border-b border-slate-800 text-xs text-slate-400">
                              <span className="font-mono uppercase font-semibold text-slate-300">
                                {language}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(codeString);
                                }}
                                className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                              >
                                <FiCopy className="text-xs" />
                                <span>Copy Code</span>
                              </button>
                            </div>
                            <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-slate-200">
                              <code>{children}</code>
                            </pre>
                          </div>
                        );
                      },
                      a: ({ href, children }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 dark:text-blue-400 underline underline-offset-4 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                        >
                          {children}
                        </a>
                      ),
                      table: ({ children }) => (
                        <div className="my-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs sm:text-sm">
                            {children}
                          </table>
                        </div>
                      ),
                      th: ({ children }) => (
                        <th className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 font-semibold text-slate-900 dark:text-white">
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800/60 text-slate-700 dark:text-slate-300">
                          {children}
                        </td>
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              )}

              {/* Message Footer Action Bar */}
              {!message.isError && (
                <div className="flex items-center gap-1.5 mt-3 pt-2 text-slate-400 dark:text-slate-500 text-xs">
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer"
                    title="Copy response"
                  >
                    {copied ? (
                      <>
                        <FiCheck className="text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied!</span>
                      </>
                    ) : (
                      <>
                        <FiCopy />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer"
                    title="Share response"
                  >
                    <FiShare2 />
                    <span>Share</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
