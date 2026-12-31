import list from '../../resources/practice/skills.json'
import { topics } from '../lib/topics'

export const iv = topics.find(t => t.id === 'arm-iv')!
export const skills = list
export const skillName = (id: string) => id === 'iv' ? iv.ko : skills.find(s => s.id === id)?.ko
