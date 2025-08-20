export type Message = {
  role: 'user' | 'model';
  content: string;
};

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
};
