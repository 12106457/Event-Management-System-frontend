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
  updateLogs: updateLogs[];
  // __v: number;
}
export interface updateLogs{
   updatedBy: string,
    message: string,   // add this
    previousValues?: any,
    updatedValues?: any,
    updatedAt: string
}


