export type SynergyTemplateId = "mvp_speedrun" | "validation_sprint" | "customer_discovery";

export interface SynergyComplementarySkill {
  skill: string;
  possessedBy: string;
  synergyBenefit: string;
}

export interface SynergyMilestone {
  title: string;
  description: string;
  daysFromNow: number;
}

export interface SynergyReport {
  compatibilityScore: number;
  complementarySkills: SynergyComplementarySkill[];
  potentialFrictions: string[];
  icebreakerPrompts: string[];
  sprintRoadmap: SynergyMilestone[];
}
