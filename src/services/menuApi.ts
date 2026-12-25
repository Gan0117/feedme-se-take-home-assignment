import type { MenuCategory, MenuItem } from '../engine/types';
import { MENU_CATEGORIES, MENU_ITEMS } from '../mocks/menu.mock';
import { getServiceConfig, waitLatency } from './serviceConfig';

export interface MenuFilters {
  category?: 'ALL' | MenuCategory;
  search?: string;
}

export const menuApi = {
  getCategories(): MenuCategory[] {
    return [...MENU_CATEGORIES];
  },

  async listMenuItems(filters?: MenuFilters): Promise<MenuItem[]> {
    await waitLatency(getServiceConfig().menuLatencyMs);
    const category = filters?.category ?? 'ALL';
    const query = filters?.search?.trim().toLowerCase() ?? '';

    return MENU_ITEMS.filter((item) => {
      if (category !== 'ALL' && item.category !== category) {
        return false;
      }
      if (query) {
        const haystack = `${item.name} ${item.description} ${item.category}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    }).map((item) => ({ ...item }));
  },
};
