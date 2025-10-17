export interface Profile {
   _id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  // __v: number;
}

export interface Event {
  _id: string;
  profiles: Profile[];
  timezone: string;
  start: string;
  end: string;
  createdAt: string;
  updatedAt: string;
  updateLogs?: updateLog[];
  // __v: number;
}
export interface updateLog{
   updatedBy: string,
    message: string,   // add this
    previousValues?: Record<string, unknown>; // instead of any
    updatedValues?: Record<string, unknown>;  // instead of any
    updatedAt: string
}


