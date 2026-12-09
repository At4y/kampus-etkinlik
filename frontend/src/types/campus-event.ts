export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

export interface CampusEvent {
  _id: string;
  title: string;
  category: Category;
  date: string;
  time: string;
  location: string;
  capacity: number;
  description: string;
  owner: string;
  image?: string;
}   

export interface EventFormData {
  title: string;
  category: Category | "";
  date: string;
  time: string;
  location: string;
  capacity: string;
  description: string;
  image?: string;
}

export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;


export interface User {
  _id: string;
  name: string;
  email: string;
}