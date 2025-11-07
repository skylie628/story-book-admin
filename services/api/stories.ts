import { apiClient } from './client';
import { Story, Page } from '@/types/models';
import { PaginatedStories } from '@/types/api';

export const storiesService = {
  getAll: async (page = 1, limit = 100): Promise<PaginatedStories> => {
    const response = await apiClient.get<PaginatedStories>('/stories', {
      params: { page, limit },
    });
    return response.data;
  },

  getById: async (id: string): Promise<Story> => {
    const response = await apiClient.get<Story>(`/stories/${id}`);
    return response.data;
  },

  getPages: async (storyId: string): Promise<Page[]> => {
    const response = await apiClient.get<Page[]>(`/stories/${storyId}/pages`);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/stories/${id}`);
  },
};

