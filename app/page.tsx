"use client";

import React, { useEffect, useState } from "react";
import CreateEventForm from "@/app/components/CreateEventForm";
import EventsList from "@/app/components/EventsList";
import { Event, Profile } from "@/app/types/event";
import ProfileSelector from "./components/ProfileSelector";
import { ITimezone } from "react-timezone-select";
import dayjs from "dayjs";
import toast from "react-hot-toast";

const EventManagementApp: React.FC = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [viewTimezone, setViewTimezone] = useState<ITimezone | null>(null);

  
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch profiles from API
  useEffect(() => {
    fetchProfiles();
  }, []);

 useEffect(() => {
    const tzString = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const tzObject = {
      value: "Asia/Kolkata",
      label: "(GMT+5:30) Chennai, Kolkata, Mumbai, New Delhi", // optionally a nicer label
      abbrev: tzString.split('/').pop(), // "Calcutta"
    };

    setViewTimezone(tzObject);
  }, []);


  const fetchProfiles = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profiles`);
      const data = await res.json();
      setProfiles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
    }
  };

 useEffect(() => {
  if (selectedProfile && viewTimezone) { 
    fetchEvents();
  }
}, [selectedProfile, viewTimezone]);

 const fetchEvents = async () => {
  if (!selectedProfile || !viewTimezone) return;

  // Handle both object and string cases
  const timezoneValue =
    typeof viewTimezone === "string" ? viewTimezone : viewTimezone.value;

  console.log("Fetching events for profile:", selectedProfile, "with timezone:", timezoneValue);

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/events/${selectedProfile?._id}?timezone=${timezoneValue}`
    );
    const data = await res.json();
    setEvents(Array.isArray(data) ? data : []);
    toast.success("Events loaded successfully!");
  } catch (err) {
    console.log(err);
  }
};


  // Create new profile
  const handleProfileCreate = async (name: string) => {
    if (!name.trim()) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profiles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      // setProfiles((prev) => [...prev, data]);
      toast.success("New profile created!");
      fetchProfiles();

    } catch (err) {
      console.log(err);
    }
  };

  // Add new event from CreateEventForm
  const handleAddEvent = (
    selectedProfiles: Profile[],
    timezone: string,
    startDate: string,
    startTime: string,
    endDate: string,
    endTime: string
  ) => {
    const payload = {
      profiles: selectedProfiles.map((p) => p._id),
      timezone: timezone,
      start: `${startDate}T${startTime}`,
      end: `${endDate}T${endTime}`,
    };
    console.log(payload);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((data) => {
        fetchEvents();
        toast.success("Event created successfully!");
      })
      .catch((err) => {console.log(err);
      toast.error("Failed to create event.");
      }
    );
  };

  const handleUpdateEvent = ( selectedProfiles: Profile[],
    timezone: string,
    startDate: string,
    startTime: string,
    endDate: string,
    endTime: string,
    eventId: string) => {

    const startISO = dayjs(`${startDate}T${startTime}`).toISOString();
    const endISO = dayjs(`${endDate}T${endTime}`).toISOString();
    const payload = {
      profiles: selectedProfiles.map((p) => p._id),
      timezone: timezone,
      start: startISO,
      end: endISO,
      updatedBy: selectedProfile?._id || "Unknown"
    };
    console.log(payload);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((data) => {
        fetchEvents();
      })
      .catch((err) => console.log(err));
  };


  
  
 

  

  return (
    <div className=" bg-[#f6f7f9] p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
         <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Event Management</h1>
            <p className="text-gray-500 mt-1">
              Create and manage events across multiple timezones
            </p>
          </div>

          {/* Single Profile Selector */}
          <ProfileSelector
            selectedProfile={selectedProfile}
            showProfileDropdown={showProfileDropdown}
            setShowProfileDropdown={setShowProfileDropdown}
            profiles={profiles}
            setProfiles={setProfiles}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            handleProfileSelect={setSelectedProfile}
            handleProfileCreate={handleProfileCreate}
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-2 gap-6">
          <CreateEventForm
            profiles={profiles}
            handleCreateEvent={handleAddEvent}
            handleProfileCreate={handleProfileCreate}
          />

          <EventsList
            events={events}
            setEvents={setEvents}
            viewTimezone={viewTimezone}
            setViewTimezone={setViewTimezone}
            profiles={profiles}
            handleProfileCreate={handleProfileCreate}
            handleUpdateEvent={handleUpdateEvent}
          />
        </div>
      </div>
    </div>
  );
};

export default EventManagementApp;
