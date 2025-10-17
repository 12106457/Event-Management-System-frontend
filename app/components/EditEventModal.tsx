"use client";
import React, { useEffect, useRef, useState } from "react";
import { Calendar, Clock, X } from "lucide-react";
import { Profile, Event } from "../types/event";
import TimezoneSelect, { ITimezone } from "react-timezone-select";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

const parseDateForInput = (dateStr: string) => {
  if (!dateStr) return { date: "", time: "" };
  const date = dayjs(dateStr, "MMM DD, YYYY [at] hh:mm A");
  if (!date.isValid()) return { date: "", time: "" };
  return {
    date: date.format("YYYY-MM-DD"), // for input[type=date]
    time: date.format("HH:mm")       // for input[type=time]
  };
};

interface EditEventModalProps {
  showEditModal: boolean;
  setShowEditModal: React.Dispatch<React.SetStateAction<boolean>>;
  editingEvent: Event | null;
  handleUpdateEvent: (
    selectedProfiles: Profile[],
    timezone: string,
    startDate: string,
    startTime: string,
    endDate: string,
    endTime: string,
    eventId: string
  ) => void;
  profiles: Profile[];
  handleProfileCreate: (name: string) => void;
}

const EditEventModal: React.FC<EditEventModalProps> = ({
  showEditModal,
  setShowEditModal,
  editingEvent,
  handleUpdateEvent,
  profiles,
  handleProfileCreate
}) => {
 

  const [selectedProfiles, setSelectedProfiles] = useState<Profile[]>([]);
  const [selectedTimezone, setSelectedTimezone] = useState<ITimezone>({ value: "", label: "" });
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddProfileInput, setShowAddProfileInput] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editingEvent) {
      // set values when editingEvent changes
      setSelectedProfiles(editingEvent.profiles || []);
      setSelectedTimezone({ value: editingEvent.timezone, label: editingEvent.timezone });
      const { date: startD, time: startT } = parseDateForInput(editingEvent.start);
      const { date: endD, time: endT } = parseDateForInput(editingEvent.end);
      setStartDate(startD);
      setStartTime(startT);
      setEndDate(endD);
      setEndTime(endT);
    }
  }, [editingEvent]);

  const filteredProfiles = Array.isArray(profiles)
    ? profiles.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const toggleProfileSelection = (profile: Profile) => {
    setSelectedProfiles((prev) =>
      prev.some((p) => p._id === profile._id)
        ? prev.filter((p) => p._id !== profile._id)
        : [...prev, profile]
    );
  };

  const getTimezoneValue = (tz: ITimezone | null | undefined) => {
    if (!tz) return editingEvent?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (typeof tz === "string") return tz;
    const cast = tz as unknown as { value?: string; label?: string };
    return cast.value ?? cast.label ?? editingEvent?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  };

  const handleSave = () => {
    handleUpdateEvent(
      selectedProfiles,
      getTimezoneValue(selectedTimezone),
      startDate,
      startTime,
      endDate,
      endTime,
      editingEvent?._id||""
    );
    setShowEditModal(false);
  };


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

   if (!showEditModal || !editingEvent) return null;

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg w-[480px] shadow-xl relative">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">Edit Event</h2>
          <button
            onClick={() => setShowEditModal(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-4">
          {/* Profiles */}
          <div className="relative mb-4" ref={dropdownRef}>
             <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Profiles
            </label>
            <input
              type="text"
              placeholder={
                selectedProfiles.length === 0
                  ? "Search profiles..."
                  : `${selectedProfiles.length} profile${selectedProfiles.length > 1 ? "s" : ""} selected`
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setShowDropdown(true)}
              className={`w-full p-2.5 border rounded outline-none text-sm placeholder:font-medium placeholder:text-black ${
                showDropdown ? "border-[#946fda]" : "border-b border-gray-200"
              }`}
              readOnly={selectedProfiles.length > 0} 
            />

            {showDropdown && (
              <div className="absolute top-full left-0 right-0 bg-white border rounded shadow z-10 max-h-80 w-60 flex flex-col mt-0.5">
                <ul className="flex-1 overflow-y-auto">
                  {filteredProfiles.map((profile) => (
                    <li
                      key={profile._id}
                      onClick={() => toggleProfileSelection(profile)}
                      className="p-2 cursor-pointer hover:bg-[#946fda] hover:text-white flex justify-start gap-1 items-center"
                    >
                      {selectedProfiles.some((p) => p._id === profile._id) && <span>✔</span>}
                      <span>{profile.name}</span>
                    </li>
                  ))}

                  {filteredProfiles.length === 0 && (
                    <li className="p-2 text-gray-400 text-sm text-center">
                      No profiles found
                    </li>
                  )}
                </ul>

                {!showAddProfileInput ? (
                  <div className="border-t p-2 text-center">
                    <button
                      onClick={() => setShowAddProfileInput(true)}
                      className="bg-[#946fda] text-white border-[#946fda] text-left border px-3 py-2 rounded text-sm w-full"
                    >
                      + Add Profile
                    </button>
                  </div>
                ) : (
                  <div className="border-t p-1 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Name"
                      value={newProfileName}
                      onChange={(e) => setNewProfileName(e.target.value)}
                      className="border p-2 rounded w-full text-sm active:border-[#946fda] focus:border-2 focus:border-[#946fda] outline-none"
                    />
                    <button
                      onClick={() => {
                        handleProfileCreate(newProfileName.trim());
                        setNewProfileName("");
                        setShowAddProfileInput(false);
                      }}
                      className="bg-[#946fda] text-white px-3 py-2 rounded text-sm whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Timezone */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Timezone
            </label>
            <div className="relative">
              <div className="my-4">
                <TimezoneSelect value={selectedTimezone} onChange={setSelectedTimezone} />
              </div>
            </div>
          </div>

          {/* Start Date & Time */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Start Date & Time
            </label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input
                  type="date"
                  value={startDate}
                  max={endDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div className="relative w-36">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>

          {/* End Date & Time */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              End Date & Time
            </label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div className="relative w-36">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <button
            onClick={() => setShowEditModal(false)}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
          >
            Update Event
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditEventModal;
