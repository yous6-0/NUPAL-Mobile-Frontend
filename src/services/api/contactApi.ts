import { apiClient } from './baseClient';
import { ContactDto, ContactResponse } from './types/contact.types';

export const contactApi = {
  /**
   * Submit contact form
   * No authentication required
   */
  async submitContact(data: ContactDto): Promise<ContactResponse> {
    return apiClient.post<ContactResponse>('/api/contact', data, false);
  },
};

