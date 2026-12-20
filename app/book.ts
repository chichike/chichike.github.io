export type Entry = {
  id: string;
  title: string;
  date: string;
  category: string;
  minutes: number;
};

export type Profile = {
  name: string;
  bio: string;
  about: string;
  github?: string;
  bilibili?: string;
  qq?: string;
  email?: string;
};

export type Article = Entry & {
  html: string;
  headings: { id: string; text: string; level: number }[];
};

export type Page = {
  profile: Profile;
  posts: Entry[];
  article?: Article;
  archive?: boolean;
  searchFile: string;
  demo: boolean;
};

export function articleUrl(id: string) {
  return "./posts/" + encodeURIComponent(id) + ".html";
}
