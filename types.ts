export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  status?: 'sent' | 'delivered' | 'read';
}

export interface ChatSessionConfig {
  apiKey: string;
  model: string;
}

export interface UserProfile {
  id: string;
  name: string;
  status: string;
  phoneNumber: string;
  balance: number;
  avatar: string;
}
