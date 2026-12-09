export interface EducationEntry {
  index: string;
  institution: string;
  credential: string;
  periodOrScore: string;
  detailLabel?: string;
}

export const EDUCATION_ENTRIES: readonly EducationEntry[] = [
  {
    index: '01',
    institution: 'Kakinada Institute of Engineering',
    credential: 'Bachelor of Technology (B.Tech) in Computer Science Engineering (Artificial Intelligence)',
    periodOrScore: '2024 – 2028',
    detailLabel: 'Timeline',
  },
  {
    index: '02',
    institution: 'Vidhya Vikas',
    credential: 'Intermediate',
    periodOrScore: 'Percentage: 81.5%',
    detailLabel: 'Academic Score',
  },
  {
    index: '03',
    institution: 'SSC Government High School, Borrampalam',
    credential: 'SSC',
    periodOrScore: 'Percentage: 78%',
    detailLabel: 'Academic Score',
  },
] as const;
