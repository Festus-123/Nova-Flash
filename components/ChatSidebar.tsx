"use client";

import React from "react";
import {
  FiPlus,
  FiMessageSquare,
  FiTrash2,
  FiX,
  FiSliders,
  FiZap,
  FiLayers,
} from "react-icons/fi";
import { ChatSession } from "@/types/chat";

interface ChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onClearAllSessions: () => void;
  onOpenImageStudio: () => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  isOpen,
  onClose,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onClearAllSessions,
  onOpenImageStudio,
}) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-72 sm:w-80 flex flex-col bg-slate-900 border-r border-slate-800 text-slate-200 transition-transform duration-300 ease-in-out shrink-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <FiZap className="text-base" />
            </div>
            <div>
              <h2 className="font-bold text-sm tracking-wide text-white">Nova AI Studio</h2>
              <p className="text-[11px] text-slate-400">Research & Vision Suite</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Close sidebar"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="p-3 space-y-2 border-b border-slate-800/80">
          {/* New Chat Button */}
          <button
            type="button"
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium text-xs sm:text-sm shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            <FiPlus className="text-base" />
            <span>New Conversation</span>
          </button>

          {/* Quick Image Tools Button */}
          <button
            type="button"
            onClick={() => {
              onOpenImageStudio();
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700/80 text-slate-200 hover:text-white rounded-xl font-medium text-xs sm:text-sm border border-slate-700/60 transition-all cursor-pointer"
          >
            <FiSliders className="text-blue-400 text-sm" />
            <span>Image Studio & Filters</span>
          </button>
        </div>

        {/* Saved Sessions List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Conversations</span>
            <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
              {sessions.length}
            </span>
          </div>

          {sessions.length === 0 ? (
            <div className="p-6 text-center text-slate-500 text-xs">
              <FiMessageSquare className="mx-auto text-2xl mb-2 opacity-40" />
              <p>No previous conversations</p>
            </div>
          ) : (
            sessions.map((sess) => {
              const isActive = sess.id === currentSessionId;
              return (
                <div
                  key={sess.id}
                  onClick={() => {
                    onSelectSession(sess.id);
                    if (window.innerWidth < 1024) onClose();
                  }}
                  className={`group relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer transition-all ${
                    isActive
                      ? "bg-slate-800 text-white font-medium shadow-sm border border-slate-700/80"
                      : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <FiMessageSquare
                      className={`text-sm shrink-0 ${
                        isActive ? "text-blue-400" : "text-slate-400"
                      }`}
                    />
                    <span className="truncate">{sess.title || "Untitled Chat"}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => onDeleteSession(sess.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-400 hover:bg-slate-700/60 rounded-md transition-all cursor-pointer"
                    title="Delete conversation"
                  >
                    <FiTrash2 className="text-xs" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 space-y-2">
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onClearAllSessions}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-red-400 hover:bg-slate-800/60 rounded-lg transition-colors cursor-pointer"
            >
              <FiTrash2 className="text-xs" />
              <span>Clear History</span>
            </button>
          )}

          <div className="px-2 py-1.5 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>API Ready</span>
            </div>
            <span className="font-mono text-[10px] text-slate-400">v2.0</span>
          </div>
        </div>
      </aside>
    </>
  );
};
