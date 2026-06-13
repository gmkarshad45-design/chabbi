import { sealBallot } from './security';
export type CodeRecord={codeHash:string; expiresAt:Date; usedAt?:Date|null; revokedAt?:Date|null};
export type ElectionWindow={startsAt:Date; endsAt:Date; status:string};
export function validateVotingCode(code:string, record:CodeRecord|undefined, now=new Date()){ if(!record) throw new Error('Voting code was not found.'); if(record.revokedAt) throw new Error('Voting code has been revoked.'); if(record.usedAt) throw new Error('This voting code has already been used.'); if(record.expiresAt < now) throw new Error('Voting code has expired.'); return true; }
export function assertElectionOpen(window:ElectionWindow, now=new Date()){ if(now < window.startsAt) throw new Error('Voting has not started yet.'); if(now > window.endsAt || window.status==='CLOSED') throw new Error('Voting is closed.'); }
export function submitSealedBallot(args:{code:string; codeRecord:CodeRecord; election:ElectionWindow & {publicKeyPem:string}; selection:unknown; now?:Date}){ const now=args.now||new Date(); validateVotingCode(args.code,args.codeRecord,now); assertElectionOpen(args.election,now); return sealBallot(args.election.publicKeyPem,args.selection); }
