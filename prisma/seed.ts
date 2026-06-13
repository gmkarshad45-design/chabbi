import { PrismaClient } from '@prisma/client';
import { generateElectionKeyPair, hashValue } from '../src/lib/security';
const prisma = new PrismaClient();
async function main(){
  const tenant = await prisma.tenant.upsert({where:{slug:'demo-college'},update:{},create:{name:'Demo National College',slug:'demo-college',subscriptionPlan:'Pilot'}});
  await prisma.brandingSettings.upsert({where:{tenantId:tenant.id},update:{},create:{tenantId:tenant.id,collegeName:'Demo National College',primaryAccentColour:'#8b1e3f'}});
  const keys = generateElectionKeyPair();
  const election = await prisma.election.upsert({where:{tenantId_slug:{tenantId:tenant.id,slug:'student-union-2026'}},update:{},create:{tenantId:tenant.id,slug:'student-union-2026',name:'Student Union Election 2026',academicYear:'2026-27',status:'SCHEDULED',publicKeyPem:keys.publicKey,privateKeyEscrowRef:'offline-trustee-vault',eligibleVoterCount:900}});
  await prisma.electionSettings.upsert({where:{electionId:election.id},update:{},create:{electionId:election.id,votingStartsAt:new Date('2026-07-01T03:30:00Z'),votingEndsAt:new Date('2026-07-01T12:30:00Z'),resultPublishesAt:new Date('2026-07-01T14:30:00Z'),countingStartsAt:new Date('2026-07-01T14:35:00Z'),timeZone:'Asia/Kolkata',maxVotesAllowed:4,demoMode:true}});
  for (const [i,name] of ['Chairperson','General Secretary','Arts Secretary','Sports Captain'].entries()){
    const position = await prisma.position.create({data:{electionId:election.id,name,sortOrder:i}});
    for (const [j,candidate] of ['Asha Rao','Kabir Menon','Meera Singh'].entries()) await prisma.candidate.create({data:{electionId:election.id,positionId:position.id,name:`${candidate} ${i+1}`,panelName:['Unity Panel','Campus Voice','Progress Forum'][j],slogan:'Vote for a brighter campus',sortOrder:j,assets:{create:[{kind:'PHOTO',objectKey:`placeholders/photo-${i}-${j}.svg`,mimeType:'image/svg+xml',sizeBytes:512},{kind:'SYMBOL',objectKey:`placeholders/symbol-${i}-${j}.svg`,mimeType:'image/svg+xml',sizeBytes:512}]}}});
  }
  for (let i=1;i<=25;i++) await prisma.voterAuthorisation.create({data:{electionId:election.id,codeHash:hashValue(`DEMO-${String(i).padStart(3,'0')}`),expiresAt:new Date('2026-07-01T12:30:00Z')}});
}
main().finally(()=>prisma.$disconnect());
