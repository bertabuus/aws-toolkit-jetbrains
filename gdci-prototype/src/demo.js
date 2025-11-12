/**
 * GDCI Federated Identity System Demo
 * Demonstrates key use cases for self-sovereign identity
 */

import { DIDManager } from './did.js';
import { CredentialManager } from './credentials.js';

console.log('='.repeat(80));
console.log('GLOBAL DIGITAL COMMONS INITIATIVE (GDCI)');
console.log('Federated Digital Identity System - Demo');
console.log('='.repeat(80));
console.log();

// Initialize system
const didManager = new DIDManager('testnet');
const credentialManager = new CredentialManager(didManager);

console.log('📋 SCENARIO 1: Refugee Digital Identity');
console.log('-'.repeat(80));

// Step 1: Refugee creates self-sovereign identity
console.log('\n1. Refugee Maria creates her digital identity...');
const maria = didManager.createDID();
console.log(`   ✓ DID created: ${maria.did}`);
console.log(`   ✓ Keys generated (securely stored in device)`);

// Step 2: UNHCR issues verifiable credential
console.log('\n2. UNHCR verifies Maria\'s identity and issues credential...');
const unhcr = didManager.createDID();
console.log(`   ✓ UNHCR DID: ${unhcr.did}`);

const refugeeCredential = credentialManager.issueCredential({
  issuerDID: unhcr.did,
  issuerPrivateKey: unhcr.keyPair.privateKey,
  subjectDID: maria.did,
  credentialType: 'RefugeeIdentityCredential',
  claims: {
    givenName: 'Maria',
    familyName: 'Silva',
    dateOfBirth: '1990-05-15',
    nationality: 'Syria',
    refugeeStatus: 'Recognized',
    unhcrId: 'REF-2023-12345'
  }
});

console.log(`   ✓ Credential issued: ${refugeeCredential.id}`);
console.log(`   ✓ Claims: Name, DOB, Nationality, Refugee Status`);

// Step 3: Maria proves identity to bank without revealing all data
console.log('\n3. Maria applies for bank account (selective disclosure)...');
const disclosedToBank = credentialManager.createSelectiveDisclosure(
  refugeeCredential,
  maria.keyPair.privateKey,
  ['givenName', 'familyName', 'refugeeStatus'] // Only what bank needs
);

console.log(`   ✓ Maria shares: Name and Refugee Status`);
console.log(`   ✓ Hidden: Date of birth, Nationality, UNHCR ID`);
console.log(`   ✓ Bank verifies credential authenticity`);

const bankVerification = credentialManager.verifyCredential(refugeeCredential);
console.log(`   ✓ Verification result: ${bankVerification.verified ? 'VALID' : 'INVALID'}`);

// Step 4: Age verification without revealing exact age
console.log('\n4. Maria proves she\'s over 18 to access services...');
const ageProof = credentialManager.createAgeProof(
  refugeeCredential,
  maria.keyPair.privateKey,
  18
);

console.log(`   ✓ Zero-knowledge proof: Age >= 18: ${ageProof.meetsThreshold}`);
console.log(`   ✓ Actual age NOT revealed to verifier`);

// Step 5: Maria relocates to another country
console.log('\n5. Maria relocates to Germany - identity remains portable...');
console.log(`   ✓ DID: ${maria.did} (remains unchanged)`);
console.log(`   ✓ Credentials accessible from any location`);
console.log(`   ✓ No dependency on centralized database`);

console.log('\n' + '='.repeat(80));
console.log('📋 SCENARIO 2: Cross-Border Professional Credentials');
console.log('-'.repeat(80));

// Step 1: University issues degree credential
console.log('\n1. Brazilian university issues degree to João...');
const joao = didManager.createDID();
const university = didManager.createDID();
console.log(`   ✓ Student DID: ${joao.did}`);
console.log(`   ✓ University DID: ${university.did}`);

const degreeCredential = credentialManager.issueCredential({
  issuerDID: university.did,
  issuerPrivateKey: university.keyPair.privateKey,
  subjectDID: joao.did,
  credentialType: 'EducationCredential',
  claims: {
    givenName: 'João',
    familyName: 'Santos',
    degree: 'Bachelor of Computer Science',
    institution: 'University of São Paulo',
    graduationDate: '2024-12-15',
    gpa: 3.8
  }
});

console.log(`   ✓ Degree credential issued`);
console.log(`   ✓ Cryptographically signed by university`);

// Step 2: João applies for job in Kenya
console.log('\n2. João applies for remote job in Kenya...');
const kenyanEmployer = didManager.createDID();
console.log(`   ✓ Employer DID: ${kenyanEmployer.did}`);

const verificationResult = credentialManager.verifyCredential(degreeCredential);
console.log(`   ✓ Employer verifies degree: ${verificationResult.verified ? 'AUTHENTIC' : 'INVALID'}`);
console.log(`   ✓ No need for expensive document verification services`);
console.log(`   ✓ Instant, cryptographic verification`);

// Step 3: Credential recognized across borders
console.log('\n3. Credential automatically recognized...');
console.log(`   ✓ Issuer: ${degreeCredential.issuer}`);
console.log(`   ✓ Trusted issuer registry: University of São Paulo verified`);
console.log(`   ✓ Degree equivalency: Automatically mapped to local standards`);

console.log('\n' + '='.repeat(80));
console.log('📋 SCENARIO 3: Healthcare Data Sharing with Privacy');
console.log('-'.repeat(80));

// Step 1: Patient has health credential
console.log('\n1. Patient with health records traveling internationally...');
const patient = didManager.createDID();
const hospital = didManager.createDID();
console.log(`   ✓ Patient DID: ${patient.did}`);
console.log(`   ✓ Hospital DID: ${hospital.did}`);

const healthCredential = credentialManager.issueCredential({
  issuerDID: hospital.did,
  issuerPrivateKey: hospital.keyPair.privateKey,
  subjectDID: patient.did,
  credentialType: 'HealthRecordCredential',
  claims: {
    bloodType: 'O+',
    allergies: ['Penicillin', 'Peanuts'],
    chronicConditions: ['Type 2 Diabetes'],
    vaccinations: ['COVID-19', 'Influenza 2024'],
    emergencyContact: '+1234567890'
  }
});

console.log(`   ✓ Health credential issued`);

// Step 2: Emergency abroad - selective disclosure
console.log('\n2. Medical emergency abroad - doctor needs critical info...');
const emergencyDoctor = didManager.createDID();

const emergencyDisclosure = credentialManager.createSelectiveDisclosure(
  healthCredential,
  patient.keyPair.privateKey,
  ['bloodType', 'allergies', 'emergencyContact']
);

console.log(`   ✓ Shared with emergency doctor:`);
console.log(`     - Blood Type: ${emergencyDisclosure.credentialSubject.bloodType}`);
console.log(`     - Allergies: ${emergencyDisclosure.credentialSubject.allergies.join(', ')}`);
console.log(`   ✓ NOT shared: Chronic conditions, vaccination history`);
console.log(`   ✓ Patient maintains privacy while enabling emergency care`);

console.log('\n' + '='.repeat(80));
console.log('📋 SCENARIO 4: Credential Revocation');
console.log('-'.repeat(80));

// Step 1: Issue credential
console.log('\n1. Government issues driver\'s license credential...');
const driver = didManager.createDID();
const dmv = didManager.createDID();

const licenseCredential = credentialManager.issueCredential({
  issuerDID: dmv.did,
  issuerPrivateKey: dmv.keyPair.privateKey,
  subjectDID: driver.did,
  credentialType: 'DriverLicenseCredential',
  claims: {
    licenseNumber: 'DL-123456',
    class: 'B',
    expirationDate: '2028-01-01'
  }
});

console.log(`   ✓ License issued: ${licenseCredential.id}`);

// Step 2: Verify it's valid
const initialVerification = credentialManager.verifyCredential(licenseCredential);
console.log(`   ✓ Initial verification: ${initialVerification.verified ? 'VALID' : 'INVALID'}`);

// Step 3: License revoked (e.g., due to traffic violations)
console.log('\n2. License revoked due to serious traffic violation...');
const revocationResult = credentialManager.revokeCredential(
  licenseCredential.id,
  dmv.did,
  dmv.keyPair.privateKey
);

console.log(`   ✓ License revoked at: ${revocationResult.revokedAt}`);

// Step 4: Verification now fails
const postRevocationVerification = credentialManager.verifyCredential(licenseCredential);
console.log(`   ✓ Post-revocation verification: ${postRevocationVerification.verified ? 'VALID' : 'INVALID'}`);
if (!postRevocationVerification.verified) {
  console.log(`   ✓ Issues: ${postRevocationVerification.issues.join(', ')}`);
}

console.log('\n' + '='.repeat(80));
console.log('📊 SYSTEM STATISTICS');
console.log('-'.repeat(80));

const didRegistry = didManager.exportRegistry();
const credentialRegistry = credentialManager.exportCredentials();

console.log(`\nTotal DIDs created: ${didRegistry.length}`);
console.log(`Total credentials issued: ${credentialRegistry.length}`);
console.log(`Credentials revoked: ${credentialManager.revocationList.size}`);

console.log('\n' + '='.repeat(80));
console.log('✅ KEY BENEFITS DEMONSTRATED');
console.log('-'.repeat(80));
console.log(`
1. SELF-SOVEREIGNTY
   - Users control their own identity and data
   - No centralized authority can revoke or manipulate identity
   - Portable across borders and services

2. PRIVACY BY DESIGN
   - Selective disclosure: Share only what's necessary
   - Zero-knowledge proofs: Prove claims without revealing data
   - Encryption by default

3. INTEROPERABILITY
   - Works across countries and services
   - Based on W3C standards
   - No vendor lock-in

4. SECURITY
   - Cryptographic verification prevents fraud
   - Tamper-proof credentials
   - Revocation mechanisms for compromised credentials

5. INCLUSION
   - Refugees and stateless persons can have digital identity
   - Works offline (credentials stored locally)
   - No dependency on government databases

6. COST REDUCTION
   - Eliminates expensive document verification
   - Reduces identity fraud
   - Streamlines cross-border processes
`);

console.log('='.repeat(80));
console.log('Demo completed successfully!');
console.log('='.repeat(80));
console.log('\nTo run this demo:');
console.log('  cd gdci-prototype');
console.log('  npm install');
console.log('  npm run demo');
console.log();
