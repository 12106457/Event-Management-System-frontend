import React, { useState } from "react";
import { Calendar, Clock, Edit, FileText, Users } from "lucide-react";
import { Event, Profile } from "@/app/types/event";
import EditEventModal from "@/app/components/EditEventModal";
import HistoryModal from "@/app/components/HistoryModal";
import TimezoneSelect, { ITimezone } from "react-timezone-select";

interface EventsListProps {
  events: Event[];
  setEvents: React.Dispatch<React.SetStateAction<Event[]>>;
  viewTimezone: ITimezone | null;
  setViewTimezone: React.Dispatch<React.SetStateAction<ITimezone | null>>;
  profiles: Profile[];
  handleProfileCreate: (name: string) => void;
  handleUpdateEvent:(
    selectedProfiles: Profile[],
    timezone: string,
    startDate: string,
    startTime: string,
    endDate: string,
    endTime: string,
    eventId: string
  ) => void;
}

const EventsList: React.FC<EventsListProps> = ({
  events,
  setEvents,
  viewTimezone,
  setViewTimezone,
  profiles,
  handleProfileCreate,
  handleUpdateEvent
}) => {
  // Local state for modals
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  console.log("EventsList Rendered with events:", events);

  // Handlers
  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setShowEditModal(true);
  };


  const handleViewLogs = (event: Event) => {
     setEditingEvent(event);
    setShowHistoryModal(true);
  };

  // Format helpers
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatFullDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date
      .toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
      .replace(",", " at");
  };

  return (
    <div className=" bg-white shadow rounded-2xl p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Events</h1>

        {/* Timezone Selector */}
        <div className="mb-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            View in Timezone
          </label>
          {viewTimezone && (
            <div className="my-4">
              <TimezoneSelect
                value={viewTimezone || ""}
                onChange={(da) => {
                  console.log(da);
                  setViewTimezone(da);
                }}
              />
            </div>
          )}
        </div>

        {/* Events List */}
        {events.length === 0 ? (
          <div className="bg-white  p-12 text-center">
            <p className="text-gray-500">No events found</p>
          </div>
        ) : (
          <div className="flex overflow-x-auto space-x-4 pb-2">
            {events.map((event) => (
              <div
                key={event._id}
                className="w-full h-full  bg-white rounded-xl border border-gray-300 p-5 hover:shadow-md transition-shadow flex-shrink-0"
              >
                {/* Profiles */}
                {event.profiles && event.profiles.length > 0 && (
                  <div className="flex items-center gap-2 mb-4">
                    <Users className="w-5 h-5 text-blue-600" />
                    <span className="text-gray-900 font-medium">
                      {event.profiles.map((p) => p.name).join(", ")}
                    </span>
                  </div>
                )}

                {/* Start Date */}
                <div className="mb-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <div className="text-gray-900 font-medium">
                        Start: {event.start.split("at")[0]}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600 text-sm">
                          {event.start.split("at")[1]}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* End Date */}
                <div className="mb-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <div className="text-gray-900 font-medium">
                        End: {event.end.split("at")[0]}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600 text-sm">
                          {event.end.split("at")[1]}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Metadata */}
                <div className="text-xs text-gray-400 space-y-1 mb-4">
                  <div>
                    Created: {event.createdAt}
                  </div>
                  <div>
                    Updated: {event.updatedAt}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEditEvent(event)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors border border-gray-200"
                  >
                    <Edit className="w-4 h-4" />
                    <span className="font-medium">Edit</span>
                  </button>
                  <button
                    onClick={() => handleViewLogs(event)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors border border-gray-200"
                  >
                    <FileText className="w-4 h-4" />
                    <span className="font-medium">View Logs</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {editingEvent && (
        <EditEventModal
          showEditModal={showEditModal}
          setShowEditModal={setShowEditModal}
          editingEvent={editingEvent}
          handleUpdateEvent={handleUpdateEvent}
          profiles={profiles}
          handleProfileCreate={handleProfileCreate}
        />
      )}

      <HistoryModal
        showHistoryModal={showHistoryModal}
        setShowHistoryModal={setShowHistoryModal}
        selectedEventHistory={editingEvent ? editingEvent.updateLogs : []}
      />
    </div>
  );
};

export default EventsList;
