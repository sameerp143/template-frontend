// export type Template = {
//   id: string;
//   title: string;
//   content: string; // HTML
//   createdAt: number;
// };


export type TemplateMode = "SMS" | "EMAIL" | "PUSH";

export type Template = {
  id: string;
  title: string;
  mode: TemplateMode;
  content: string; // HTML for EMAIL/PUSH, plain text for SMS
  createdAt: number;
};
