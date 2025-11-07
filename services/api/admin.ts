import { apiClient } from './client';
import { Story, Page } from '@/types/models';

export interface CreateStoryDto {
  title: string;
  coverImageUrl: string;
  readingMinutes: number;
  language: string;
}

export interface UpdateStoryDto {
  title?: string;
  coverImageUrl?: string;
  readingMinutes?: number;
  language?: string;
}

export interface CreatePageDto {
  pageNumber: number;
  imageUrl: string;
  textContent: string;
  audioUrl?: string;
}

export interface UpdatePageDto {
  pageNumber?: number;
  imageUrl?: string;
  textContent?: string;
  audioUrl?: string;
}

export const adminService = {
  // Story Management
  createStory: async (data: CreateStoryDto): Promise<Story> => {
    const response = await apiClient.post<Story>('/stories', data);
    return response.data;
  },

  updateStory: async (storyId: string, data: UpdateStoryDto): Promise<Story> => {
    const response = await apiClient.patch<Story>(`/stories/${storyId}`, data);
    return response.data;
  },

  deleteStory: async (storyId: string): Promise<void> => {
    await apiClient.delete(`/stories/${storyId}`);
  },

  // Page Management
  createPage: async (storyId: string, data: CreatePageDto): Promise<Page> => {
    const response = await apiClient.post<Page>(`/stories/${storyId}/pages`, data);
    return response.data;
  },

  updatePage: async (storyId: string, pageId: string, data: UpdatePageDto): Promise<Page> => {
    const response = await apiClient.patch<Page>(`/stories/${storyId}/pages/${pageId}`, data);
    return response.data;
  },

  deletePage: async (storyId: string, pageId: string): Promise<void> => {
    await apiClient.delete(`/stories/${storyId}/pages/${pageId}`);
  },
};

