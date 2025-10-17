import React, { useState, useRef, useEffect } from "react";
import { Profile } from "@/app/types/event";
import TimezoneSelect, { type ITimezone } from "react-timezone-select";
import { Calendar, Clock } from "lucide-react";


interface CreateEventFormProps {
  profiles: Profile[];
  handleCreateEvent: (
    selectedProfiles: Profile[],
    timezone: string,
    startDate: string,
    startTime: string,
    endDate: string,
    endTime: string
  ) => void;
  handleProfileCreate: (name: string) => void;
}

const CreateEventForm: React.FC<CreateEventFormProps> = ({
  profiles,
  handleCreateEvent,
  handleProfileCreate,
}) => {
  const [selectedProfiles, setSelectedProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedTimezone, setSelectedTimezone] = useState<ITimezone | null>(
    null
  );

  const dropdownRef = useRef<HTMLDivElement>(null);

  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");

  const [showAddProfileInput, setShowAddProfileInput] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tzString = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const tzObject = {
      value: "Asia/Kolkata",
      label: "(GMT+5:30) Chennai, Kolkata, Mumbai, New Delhi", // optionally a nicer label
      abbrev: tzString.split('/').pop(), // "Calcutta"
    };

    setSelectedTimezone(tzObject);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShowAddProfileInput(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredProfiles = Array.isArray(profiles)
    ? profiles.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const toggleProfileSelection = (profile: Profile) => {
    setSelectedProfiles((prev) =>
      prev.some((p) => p._id === profile._id)
        ? prev.filter((p) => p._id !== profile._id)
        : [...prev, profile]
    );
  };

  const getTimezoneValue = (tz: ITimezone | null | undefined) => {
    if (!tz) return Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (typeof tz === "string") return tz;
    const cast = tz as unknown as { value?: string; label?: string };
    return cast.value ?? cast.label ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  };

  return (
    <div className="bg-white shadow rounded-2xl p-6">
      <h2 className="text-xl font-semibold mb-4">Create Event</h2>

      {/* Multi-select Profile Dropdown */}
      <div className="relative mb-4" ref={dropdownRef}>
        <label htmlFor="" className="block text-sm font-medium mb-1">
          Profiles
        </label>
        <input
          type="text"
          placeholder={
            selectedProfiles.length === 0
              ? "Search profiles..."
              : `${selectedProfiles.length} profile${
                  selectedProfiles.length > 1 ? "s" : ""
                } selected`
          }
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setShowDropdown(true)}
          className={`w-full p-2.5 border rounded outline-none text-sm placeholder:font-medium placeholder:text-black ${
            showDropdown ? "border-[#946fda]" : "border-b border-gray-200"
          }`}
          readOnly={selectedProfiles.length > 0} // optional
        />

        {showDropdown && (
          <div className="absolute top-full left-0 right-0 bg-white border rounded shadow z-10 max-h-80 w-60 flex flex-col mt-0.5">
            {/* Scrollable list */}
            <ul className="flex-1 overflow-y-auto">
              {filteredProfiles.map((profile) => (
                <li
                  key={profile._id}
                  onClick={() => toggleProfileSelection(profile)}
                  className="p-2 cursor-pointer hover:bg-[#946fda] hover:text-white flex justify-start gap-1 items-center"
                >
                  {selectedProfiles.some((p) => p._id === profile._id) && (
                    <span>✔</span>
                  )}
                  <span>{profile.name}</span>
                </li>
              ))}

              {filteredProfiles.length === 0 && (
                <li className="p-2 text-gray-400 text-sm text-center">
                  No profiles found
                </li>
              )}
            </ul>

            {/* Add new profile section fixed at bottom */}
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
      {selectedTimezone && (
        <div className="my-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Timezone
          </label>
          <TimezoneSelect
            value={selectedTimezone}
            onChange={(da) => {
              console.log(da);
              setSelectedTimezone(da);
            }}
          />
        </div>
      )}

      {/* Start Date & Time */}
      <div className="my-2">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Start Date & Time
        </label>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* End Date & Time */}
      <div className="my-2">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          End Date & Time
        </label>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Create Event Button */}
      <button
        onClick={() => {
          const tz = getTimezoneValue(selectedTimezone);
          handleCreateEvent(
            selectedProfiles,
            tz,
            startDate,
            startTime,
            endDate,
            endTime
          );
         // Reset all form fields
          setStartDate("");
          setStartTime("");
          setEndDate("");
          setEndTime("");
          setSelectedProfiles([]); // ✅ reset selected profiles
          // setSelectedTimezone(null); // optional, reset timezone
          setSearchQuery(""); // optional, clear search input
        }}
        className="bg-[#946fda] text-white px-4 py-2 rounded w-full mt-4"
      >
        Create Event
      </button>
    </div>
  );
};

export default CreateEventForm;
