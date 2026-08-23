export type EducationLevel = 'school' | 'college' | 'overseas_degree' | 'uk_degree' | 'postgraduate';
export type EnglishComfort = 'comfortable' | 'okay' | 'prefer_own_language';
export type HoursAvailable = 'full_time' | 'part_time' | 'school_hours' | 'weekends_only';
export type MaxTravelDistance = 'walking' | '3_miles' | '5_miles' | 'anywhere';
export type ConfidenceLevel = 'low' | 'medium' | 'high';

export interface AssessmentData {
  skills: string[];
  education: EducationLevel | '';
  englishComfort: EnglishComfort | '';
  hoursAvailable: HoursAvailable | '';
  maxTravelDistance: MaxTravelDistance | '';
  ukWorkExperience: boolean | null;
  confidenceLevel: ConfidenceLevel | '';
}

export interface PathwayScore {
  pathwayId: string;
  score: number; // 0 - 100
  label: 'Highly suitable' | 'Suitable' | 'Exploratory';
  breakdown: {
    skillsMatch: number;      // max 35
    educationMatch: number;   // max 20
    hoursMatch: number;       // max 20
    travelMatch: number;      // max 15
    confidenceBonus: number;  // max 10
  };
  whyFits: string;
}

export interface Pathway {
  id: string;
  title: string;
  category: string;
  description: string;
  typicalRoles: string[];
  salaryRange: string;
  employerCount: number;
  iconName: string;
}

export type TrustSignalStatus = 'tick' | 'partial' | 'cross';

export interface TrustSignal {
  id: string;
  name: string;
  description: string;
  status: TrustSignalStatus;
  notes: string;
}

export interface Employer {
  id: string;
  pathwayId: string;
  name: string;
  area: string;
  distanceMiles: number;
  roleType: string;
  hours: string;
  indicativePay: string;
  trustScore: number; // 0 - 100
  trustBand: 'green' | 'amber' | 'red';
  verifiedDate: string;
  signals: TrustSignal[];
  about: string;
  address: string;
}

export interface CVTip {
  id: string;
  title: string;
  category: string;
  content: string;
  actionableStep: string;
}

export interface ActionPlanStep {
  id: string;
  dayNumber: number;
  title: string;
  task: string;
  timeEstimate: string;
  completed: boolean;
}
