export enum EditorType {
  HTML = 'index.html',
  CSS = 'style.css',
  JS = 'script.js',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
