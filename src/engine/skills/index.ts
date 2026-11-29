import type { Skill, SkillId } from '../types';
import { CAL_SKILLS } from './cal';

export const SKILLS: Skill[] = [...CAL_SKILLS];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s])) as Record<SkillId, Skill>;
