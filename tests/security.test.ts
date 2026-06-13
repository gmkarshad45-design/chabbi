import { describe, expect, it } from 'vitest';
import { assertNoEarlyResults, deterministicShuffle, generateElectionKeyPair, hmacChain, openBallot, sealBallot, validateUpload } from '../src/lib/security';
import { assertElectionOpen, submitSealedBallot, validateVotingCode } from '../src/lib/voting';

describe('CampusBallot sealed election controls',()=>{
  it('blocks duplicate, expired, early, and late voting attempts',()=>{
    expect(()=>validateVotingCode('x',{codeHash:'h',expiresAt:new Date(Date.now()+1000),usedAt:new Date()})).toThrow(/already been used/);
    expect(()=>validateVotingCode('x',{codeHash:'h',expiresAt:new Date(Date.now()-1000)})).toThrow(/expired/);
    expect(()=>assertElectionOpen({startsAt:new Date(Date.now()+1000),endsAt:new Date(Date.now()+2000),status:'LIVE'})).toThrow(/not started/);
    expect(()=>assertElectionOpen({startsAt:new Date(Date.now()-2000),endsAt:new Date(Date.now()-1000),status:'LIVE'})).toThrow(/closed/);
  });
  it('encrypts ballot selections and detects modified payloads',()=>{
    const {publicKey,privateKey}=generateElectionKeyPair();
    const sealed=submitSealedBallot({code:'A',codeRecord:{codeHash:'h',expiresAt:new Date(Date.now()+1000)},election:{startsAt:new Date(Date.now()-1000),endsAt:new Date(Date.now()+1000),status:'LIVE',publicKeyPem:publicKey},selection:{chair:'candidate-1'}});
    expect(sealed.encryptedPayload).not.toContain('candidate-1');
    expect(openBallot(privateKey,sealed.encryptedPayload).selection.chair).toBe('candidate-1');
    expect(()=>openBallot(privateKey,sealed.encryptedPayload.slice(0,-4)+'AAAA')).toThrow();
  });
  it('blocks early result access until official time and two trustee approvals',()=>{
    expect(()=>assertNoEarlyResults({role:'COLLEGE_ADMIN',now:new Date('2026-01-01'),resultAt:new Date('2026-01-02'),status:'CLOSED',trusteeApprovals:2,approvalsRequired:2})).toThrow(/sealed/);
    expect(()=>assertNoEarlyResults({role:'COLLEGE_ADMIN',now:new Date('2026-01-03'),resultAt:new Date('2026-01-02'),status:'CLOSED',trusteeApprovals:1,approvalsRequired:2})).toThrow(/sealed/);
  });
  it('creates tamper-evident audit hashes and deterministic replay order',()=>{
    const first=hmacChain({type:'VOTING_CLOSED'}); const second=hmacChain({type:'COUNTING_UNLOCKED'},first);
    expect(second).not.toBe(hmacChain({type:'COUNTING_UNLOCKED'},'tampered'));
    expect(deterministicShuffle([1,2,3,4],'seed')).toEqual(deterministicShuffle([1,2,3,4],'seed'));
  });
  it('rejects invalid uploads',()=>{ expect(()=>validateUpload({type:'text/html',size:10})).toThrow(/Unsupported/); expect(()=>validateUpload({type:'image/png',size:3_000_000})).toThrow(/2 MB/); });
});
