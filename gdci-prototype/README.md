# GDCI Federated Digital Identity System - Prototype

## Overview

This is a working prototype of the **Federated Digital Identity System (FDIS)**, a core component of the Global Digital Commons Initiative (GDCI). It demonstrates how self-sovereign identity and verifiable credentials can address geopolitical challenges in the digital landscape while protecting user privacy and enabling cross-border cooperation.

## Key Features

### 1. Decentralized Identifiers (DIDs)
- Create self-sovereign digital identities
- Based on public-key cryptography (secp256k1 elliptic curve)
- Portable across borders and services
- No central authority controls identity

### 2. Verifiable Credentials
- Issue tamper-proof digital credentials
- Cryptographically signed by trusted issuers
- W3C Verifiable Credentials standard compatible
- Support for multiple credential types (identity, education, health, etc.)

### 3. Privacy-Preserving Features
- **Selective Disclosure**: Share only required attributes
- **Zero-Knowledge Proofs**: Prove claims without revealing underlying data
- **Age Verification**: Prove age threshold without revealing exact birthdate

### 4. Revocation Mechanism
- Issuers can revoke compromised credentials
- Privacy-preserving revocation checks
- Real-time verification status

## Installation

```bash
cd gdci-prototype
npm install
```

## Running the Demo

```bash
npm run demo
```

The demo showcases four real-world scenarios:

1. **Refugee Digital Identity**: How displaced persons can maintain portable identity
2. **Cross-Border Professional Credentials**: Instant verification of educational qualifications
3. **Healthcare Data Sharing**: Emergency medical access with privacy
4. **Credential Revocation**: How to handle compromised or invalid credentials

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    User Wallet (Mobile/Desktop)              │
│  - Key Management                                            │
│  - Credential Storage                                        │
│  - Selective Disclosure                                      │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ DID Resolution & Verification
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    DID Registry (Distributed)                │
│  - DID Documents                                             │
│  - Public Keys                                               │
│  - Service Endpoints                                         │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ Credential Issuance
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              Trusted Issuers (Governments, NGOs)             │
│  - UNHCR, Universities, Hospitals, Government Agencies       │
│  - Issue signed credentials                                  │
│  - Manage revocation lists                                   │
└─────────────────────────────────────────────────────────────┘
```

## API Usage

### Creating a DID

```javascript
import { DIDManager } from './src/did.js';

const didManager = new DIDManager('testnet');
const identity = didManager.createDID();

console.log(identity.did); // did:gdci:testnet:abc123...
console.log(identity.keyPair); // Public/private key pair
```

### Issuing a Credential

```javascript
import { CredentialManager } from './src/credentials.js';

const credManager = new CredentialManager(didManager);

const credential = credManager.issueCredential({
  issuerDID: 'did:gdci:testnet:issuer123',
  issuerPrivateKey: issuerPrivateKey,
  subjectDID: 'did:gdci:testnet:subject456',
  credentialType: 'IdentityCredential',
  claims: {
    givenName: 'Alice',
    familyName: 'Smith',
    dateOfBirth: '1990-01-01'
  }
});
```

### Verifying a Credential

```javascript
const result = credManager.verifyCredential(credential);

if (result.verified) {
  console.log('Credential is valid');
} else {
  console.log('Issues:', result.issues);
}
```

### Selective Disclosure

```javascript
const disclosed = credManager.createSelectiveDisclosure(
  credential,
  subjectPrivateKey,
  ['givenName', 'familyName'] // Only share name, not DOB
);
```

### Zero-Knowledge Age Proof

```javascript
const ageProof = credManager.createAgeProof(
  credential,
  subjectPrivateKey,
  18 // Prove age >= 18
);

console.log(ageProof.meetsThreshold); // true/false
// Exact age never revealed!
```

## Security Considerations

### Production Deployment Would Require:

1. **Distributed Ledger**: Replace in-memory registry with blockchain (Hyperledger Indy, ION)
2. **Hardware Security**: Use secure enclaves (TPM, Secure Element) for key storage
3. **Proper zk-SNARKs**: Implement cryptographic zero-knowledge proofs (not simplified version)
4. **Key Recovery**: Social recovery mechanisms for lost keys
5. **Audit Logging**: Immutable logs of all DID operations
6. **Multi-signature**: Require multiple parties for sensitive operations
7. **Rate Limiting**: Prevent spam and DoS attacks

## Compliance

This prototype demonstrates compliance with:

- W3C Decentralized Identifiers (DIDs) v1.0
- W3C Verifiable Credentials Data Model v1.1
- GDPR Article 25 (Privacy by Design)
- UN Sustainable Development Goal 16.9 (Legal Identity for All)

## License

MIT License - Free for educational and non-commercial use

## Related Documentation

See `GEOPOLITICAL_DIGITAL_SOLUTION.md` for the full GDCI proposal including:
- Geopolitical analysis
- Cross-border data governance framework
- Decentralized cloud infrastructure
- Ethical AI commons
- Governance model
- Implementation roadmap

## Contributing

This is an open-source prototype. Contributions welcome:
- Add more credential types
- Implement proper zk-SNARKs
- Create mobile wallet interface
- Add biometric authentication
- Integrate with real blockchain networks

## Contact

For questions about GDCI or this prototype:
- GitHub: [Project Repository]
- Discussions: [Community Forum]
- Email: privacy@gdci.org (hypothetical)

---

**Built for a better digital future - one that belongs to all humanity.**
