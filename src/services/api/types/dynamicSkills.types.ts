export interface Skill {
    name: string;
    level: number;
    category: string;
}

export interface DynamicSkillsProfileDto {
    name: string;
    skills: Skill[];
}
