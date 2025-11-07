export interface Story {
  id: string;
  title: string;
  coverImageUrl: string;
  readingMinutes: number;
  viewCount: number;
  language?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Page {
  id: string;
  storyId: string;
  pageNumber: number;
  imageUrl: string;
  textContent: string;
  audioUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

