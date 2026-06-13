import { createHash, createHmac, generateKeyPairSync, privateDecrypt, publicEncrypt, randomBytes } from 'crypto';
import type { StaffRole } from './types';

const earlyResultSafeRoles: StaffRole[] = ['PLATFORM_SUPER_ADMIN','COLLEGE_ADMIN','ELECTION_OFFICER','OBSERVER'];
export function maskIp(ip: string){ return ip.includes(':') ? ip.replace(/:[^:]*$/,'::masked') : ip.replace(/\.\d+$/,'.0'); }
export function hashValue(value: string){ return createHash('sha256').update(value).digest('hex'); }
export function hmacChain(payload: unknown, previousHash = ''){ return createHmac('sha256', process.env.AUDIT_HMAC_SECRET || 'dev-audit-secret').update(previousHash).update(JSON.stringify(payload)).digest('hex'); }
export function generateElectionKeyPair(){ return generateKeyPairSync('rsa',{modulusLength:4096,publicKeyEncoding:{type:'spki',format:'pem'},privateKeyEncoding:{type:'pkcs8',format:'pem'}}); }
export function sealBallot(publicKeyPem: string, selection: unknown){ const receiptId=randomBytes(16).toString('hex'); const plaintext=Buffer.from(JSON.stringify({selection,receiptId,sealedAt:new Date().toISOString()})); const encryptedPayload=publicEncrypt(publicKeyPem, plaintext).toString('base64'); return { receiptId, encryptedPayload, integrityHash: hashValue(encryptedPayload) }; }
export function openBallot(privateKeyPem: string, encryptedPayload: string){ return JSON.parse(privateDecrypt(privateKeyPem, Buffer.from(encryptedPayload,'base64')).toString('utf8')); }
export function canViewCandidateTotals(args:{now:Date; resultAt:Date; status:string; trusteeApprovals:number; approvalsRequired:number}){ return args.now >= args.resultAt && ['COUNTING','PUBLISHED'].includes(args.status) && args.trusteeApprovals >= args.approvalsRequired; }
export function assertNoEarlyResults(args:{role:StaffRole; now:Date; resultAt:Date; status:string; trusteeApprovals:number; approvalsRequired:number}){ if(!earlyResultSafeRoles.includes(args.role)) throw new Error('Unknown role'); if(!canViewCandidateTotals(args)) throw new Error('Candidate-wise results are sealed until the official reveal and trustee unlock.'); }
export function deterministicShuffle<T>(items:T[], seed:string){ return [...items].map((item,i)=>({item,sort:hashValue(`${seed}:${i}:${JSON.stringify(item)}`)})).sort((a,b)=>a.sort.localeCompare(b.sort)).map(x=>x.item); }
export function validateUpload(file:{type:string; size:number}){ const allowed=['image/png','image/jpeg','image/webp','image/svg+xml']; if(!allowed.includes(file.type)) throw new Error('Unsupported image type'); if(file.size > 2_000_000) throw new Error('Image must be 2 MB or smaller'); return true; }
