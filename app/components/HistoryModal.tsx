"use client";
import { X, Clock } from "lucide-react";
import React from "react";
import { updateLogs } from "../types/event";

interface HistoryModalProps {
  showHistoryModal: boolean;
  setShowHistoryModal: React.Dispatch<React.SetStateAction<boolean>>;
  selectedEventHistory: updateLogs[];
}

const HistoryModal: React.FC<HistoryModalProps> = ({
  showHistoryModal,
  setShowHistoryModal,
  selectedEventHistory,
}) => {
  console.log("History Modal Rendered with logs:", selectedEventHistory);
  if (!showHistoryModal) return null;

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg w-[512px] shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-normal text-gray-900">Event Update History</h2>
          <button
            onClick={() => setShowHistoryModal(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Content */}
        <div className="px-6 py-5 max-h-[500px] overflow-y-auto">
          {selectedEventHistory.length === 0 ? (
            <p className="text-gray-500 text-sm">No edit history available.</p>
          ) : (
            <div className="space-y-6">
              {selectedEventHistory.map((log, index) => (
                <div key={index} className="flex flex-col items-start gap-1 border border-gray-500 rounded-sm p-3">
                  <div className="flex justify-center items-center gap-1">
                  <Clock className="w-4 h-4 text-gray-400  flex-shrink-0" />
                  <span className="text-sm text-gray-500 ">{log.updatedAt}</span>
                  </div>
                  <div className="flex flex-col">
                   
                    <span className="text-sm text-gray-900">{log.message}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default HistoryModal;