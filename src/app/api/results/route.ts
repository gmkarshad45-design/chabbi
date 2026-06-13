import { NextResponse } from 'next/server';
import { canViewCandidateTotals } from '@/lib/security';
export async function GET(){ const allowed=canViewCandidateTotals({now:new Date(),resultAt:new Date(Date.now()+3600000),status:'CLOSED',trusteeApprovals:0,approvalsRequired:2}); if(!allowed) return NextResponse.json({eligibleVoters:900,votesCast:642,turnoutPercent:71.33}); return NextResponse.json({totals:[]}); }
