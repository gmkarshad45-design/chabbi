export const staffRoles = ['PLATFORM_SUPER_ADMIN','COLLEGE_ADMIN','ELECTION_OFFICER','COUNTING_TRUSTEE','KIOSK_SUPERVISOR','OBSERVER'] as const;
export type StaffRole = typeof staffRoles[number];
export type ElectionStatus = 'DRAFT'|'SCHEDULED'|'LIVE'|'CLOSED'|'COUNTING'|'PUBLISHED';
export type BallotSelection = Record<string,string|null>;
