import { Story } from './models';

export interface PaginatedStories {
  data: Story[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

