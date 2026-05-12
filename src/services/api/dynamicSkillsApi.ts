import { apiClient } from './baseClient';
import { DynamicSkillsProfileDto } from './types/dynamicSkills.types';

export const dynamicSkillsApi = {
    /**
     * Fetch the user's dynamic skills profile
     */
    async fetchDynamicSkillsProfile(): Promise<DynamicSkillsProfileDto | null> {
        try {
            return await apiClient.get<DynamicSkillsProfileDto>('/api/DynamicSkills/profile', true);
        } catch (error) {
            console.error('Error fetching dynamic skills profile:', error);
            return null;
        }
    }
};
