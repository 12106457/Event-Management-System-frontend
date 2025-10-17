import React, { useState, useRef, useEffect } from "react";
import { Profile } from "@/app/types/event";

interface ProfileSelectorProps {
  selectedProfile: Profile | null;
  showProfileDropdown: boolean;
  setShowProfileDropdown: React.Dispatch<React.SetStateAction<boolean>>;
  profiles: Profile[];
  setProfiles: React.Dispatch<React.SetStateAction<Profile[]>>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  handleProfileSelect: (profile: Profile) => void;
  handleProfileCreate: (name: string) => void;
}

const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  selectedProfile,
  showProfileDropdown,
  setShowProfileDropdown,
  profiles,
  setProfiles,
  searchQuery,
  setSearchQuery,
  handleProfileSelect,
  handleProfileCreate,
}) => {
  const [newProfileName, setNewProfileName] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [showAddProfileInput, setShowAddProfileInput] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dropdownWidth, setDropdownWidth] = useState<number>(0);

  useEffect(() => {
    if (buttonRef.current) {
      setDropdownWidth(buttonRef.current.offsetWidth);
    }
  }, [buttonRef.current, showProfileDropdown]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShowProfileDropdown(false);
        setShowAddProfileInput(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  const filteredProfiles = Array.isArray(profiles)
  ? profiles.filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  : [];

  return (
    <div className="relative inline-block" ref={wrapperRef}>
      {/* Toggle Button */}
      <button
        ref={buttonRef}
        onClick={() => setShowProfileDropdown(!showProfileDropdown)}
        className="px-4 py-2 border rounded-md bg-white shadow-sm min-w-[200px] text-left w-full flex items-center justify-between"
      >
        {selectedProfile ? selectedProfile.name : "Select Profile"}
      </button>

      {/* Dropdown */}
      {showProfileDropdown && (
        <div
          className="absolute right-0 mt-0.5 bg-white border rounded-lg shadow-lg z-10"
          style={{ width: dropdownWidth || "auto" }}
        >
          {/* Search */}
          <input
            type="text"
            placeholder="Search profile..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setTimeout(() => setInputFocused(false), 150)}
            className={`w-full p-2 border-b outline-none text-sm ${
              inputFocused ? "border-[#946fda]" : "border-b border-gray-200"
            }`}
          />

          {/* List */}
          <ul className="max-h-48 overflow-y-auto">
            {filteredProfiles.length > 0 ? (
              filteredProfiles.map((profile) => (
                <li
                  key={profile._id}
                  className={`p-2 cursor-pointer hover:bg-[#946fda] hover:text-white flex items-center gap-1 ${
                    selectedProfile?._id === profile._id
                      ? "bg-[#946fda] text-white"
                      : ""
                  }`}
                  onClick={() => {
                    handleProfileSelect(profile);
                    setShowProfileDropdown(false);
                  }}
                >
                  {selectedProfile?._id === profile._id && <span>✔</span>}
                  <span>{profile.name}</span>
                </li>
              ))
            ) : (
              <li className="p-2 text-gray-400 text-sm text-center">
                No profiles found
              </li>
            )}
          </ul>

          {/* Add new profile */}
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
                //   setShowProfileDropdown(false);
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
  );
};

export default ProfileSelector;
