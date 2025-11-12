/**
 * Verifiable Credentials Implementation
 * W3C Verifiable Credentials Data Model
 */

import { randomBytes, createHash } from 'crypto';
import { v4 as uuidv4 } from 'uuid';

export class CredentialManager {
  constructor(didManager) {
    this.didManager = didManager;
    this.credentials = new Map();
    this.revocationList = new Set();
  }

  /**
   * Issue a verifiable credential
   */
  issueCredential({
    issuerDID,
    issuerPrivateKey,
    subjectDID,
    credentialType,
    claims,
    expirationDate = null
  }) {
    // Verify issuer DID exists
    const issuerDoc = this.didManager.resolveDID(issuerDID);

    // Create credential
    const credentialId = `urn:uuid:${uuidv4()}`;
    const issuanceDate = new Date().toISOString();

    const credential = {
      '@context': [
        'https://www.w3.org/2018/credentials/v1',
        'https://gdci.org/credentials/v1'
      ],
      id: credentialId,
      type: ['VerifiableCredential', credentialType],
      issuer: issuerDID,
      issuanceDate,
      expirationDate,
      credentialSubject: {
        id: subjectDID,
        ...claims
      }
    };

    // Sign credential
    const credentialHash = this._hashCredential(credential);
    const signature = this.didManager._sign(credentialHash, issuerPrivateKey);

    credential.proof = {
      type: 'EcdsaSecp256k1Signature2019',
      created: issuanceDate,
      verificationMethod: `${issuerDID}#key-1`,
      proofPurpose: 'assertionMethod',
      proofValue: signature
    };

    // Store credential
    this.credentials.set(credentialId, credential);

    return credential;
  }

  /**
   * Verify a credential
   */
  verifyCredential(credential) {
    const issues = [];

    // Check if revoked
    if (this.revocationList.has(credential.id)) {
      issues.push('Credential has been revoked');
    }

    // Check expiration
    if (credential.expirationDate) {
      const expDate = new Date(credential.expirationDate);
      if (expDate < new Date()) {
        issues.push('Credential has expired');
      }
    }

    // Verify signature
    try {
      const issuerDoc = this.didManager.resolveDID(credential.issuer);
      const publicKey = issuerDoc.publicKey[0].publicKeyHex;

      const credentialCopy = { ...credential };
      delete credentialCopy.proof;
      const credentialHash = this._hashCredential(credentialCopy);

      const isValid = this.didManager._verifySignature(
        credentialHash,
        credential.proof.proofValue,
        publicKey
      );

      if (!isValid) {
        issues.push('Invalid signature');
      }
    } catch (error) {
      issues.push(`Verification error: ${error.message}`);
    }

    return {
      verified: issues.length === 0,
      issues
    };
  }

  /**
   * Create a selective disclosure proof (zero-knowledge)
   * Simplified version - in production use zk-SNARKs
   */
  createSelectiveDisclosure(credential, subjectPrivateKey, disclosedClaims) {
    // Verify subject owns the credential
    const subjectDID = credential.credentialSubject.id;
    const subjectDoc = this.didManager.resolveDID(subjectDID);

    // Create proof of ownership
    const challenge = randomBytes(32).toString('hex');
    const ownershipProof = this.didManager._sign(challenge, subjectPrivateKey);

    // Create disclosed credential (only requested claims)
    const disclosedCredential = {
      ...credential,
      credentialSubject: {
        id: subjectDID
      }
    };

    // Add only disclosed claims
    for (const claim of disclosedClaims) {
      if (claim in credential.credentialSubject) {
        disclosedCredential.credentialSubject[claim] =
          credential.credentialSubject[claim];
      }
    }

    // Add selective disclosure proof
    disclosedCredential.selectiveDisclosure = {
      type: 'SelectiveDisclosure',
      challenge,
      ownershipProof,
      disclosedClaims
    };

    return disclosedCredential;
  }

  /**
   * Create a zero-knowledge proof for age verification
   * Proves age > threshold without revealing exact age
   */
  createAgeProof(credential, subjectPrivateKey, ageThreshold) {
    if (!credential.credentialSubject.dateOfBirth) {
      throw new Error('Credential does not contain date of birth');
    }

    const birthDate = new Date(credential.credentialSubject.dateOfBirth);
    const age = Math.floor((new Date() - birthDate) / (365.25 * 24 * 60 * 60 * 1000));

    const meetsThreshold = age >= ageThreshold;

    // In production, this would be a proper zero-knowledge proof
    // For now, we create a simple proof structure
    const challenge = randomBytes(32).toString('hex');
    const proofData = `${credential.id}:${ageThreshold}:${meetsThreshold}`;
    const signature = this.didManager._sign(proofData, subjectPrivateKey);

    return {
      type: 'AgeVerificationProof',
      credentialId: credential.id,
      subjectDID: credential.credentialSubject.id,
      ageThreshold,
      meetsThreshold,
      proof: {
        challenge,
        signature
      },
      // Timestamp for proof validity
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Revoke a credential
   */
  revokeCredential(credentialId, issuerDID, issuerPrivateKey) {
    const credential = this.credentials.get(credentialId);
    if (!credential) {
      throw new Error('Credential not found');
    }

    if (credential.issuer !== issuerDID) {
      throw new Error('Only issuer can revoke credential');
    }

    // Verify issuer authority
    const challenge = randomBytes(32).toString('hex');
    const signature = this.didManager._sign(challenge, issuerPrivateKey);
    const issuerDoc = this.didManager.resolveDID(issuerDID);
    const publicKey = issuerDoc.publicKey[0].publicKeyHex;

    if (!this.didManager._verifySignature(challenge, signature, publicKey)) {
      throw new Error('Unauthorized revocation attempt');
    }

    this.revocationList.add(credentialId);
    return {
      revoked: true,
      credentialId,
      revokedAt: new Date().toISOString()
    };
  }

  /**
   * Hash credential for signing
   */
  _hashCredential(credential) {
    const canonicalCredential = JSON.stringify(credential, Object.keys(credential).sort());
    return createHash('sha256').update(canonicalCredential).digest('hex');
  }

  /**
   * Export credentials registry
   */
  exportCredentials() {
    return Array.from(this.credentials.entries());
  }
}
