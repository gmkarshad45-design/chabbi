import { NextResponse } from 'next/server';
import { submitSealedBallot } from '@/lib/voting';
import { hashValue } from '@/lib/security';
export async function POST(req:Request){ const body=await req.json(); try{ const now=new Date(); const codeRecord={codeHash:hashValue(body.code||''),expiresAt:new Date(Date.now()+3600000)}; const sealed=submitSealedBallot({code:body.code,codeRecord,election:{startsAt:new Date(Date.now()-1000),endsAt:new Date(Date.now()+3600000),status:'LIVE',publicKeyPem:body.publicKeyPem},selection:body.selection,now}); return NextResponse.json({receiptId:sealed.receiptId,integrityHash:sealed.integrityHash}); }catch(e){ return NextResponse.json({error:e instanceof Error?e.message:'Unable to seal ballot'},{status:400}); }}
