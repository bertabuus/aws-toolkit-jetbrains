/**
 * Decentralized Identifier (DID) Implementation
 * GDCI Method: did:gdci:<network>:<identifier>
 */

import { randomBytes, createHash } from 'crypto';
import pkg from 'elliptic';
const { ec: EC } = pkg;

const ec = new EC('secp256k1');

export class DIDManager {
  constructor(network = 'testnet') {
    this.network = network;
    this.registry = new Map(); // In production, this would be a distributed ledger
  }

  /**
   * Create a new DID with associated key pair
   */
  createDID() {
    // Generate key pair
    const keyPair = ec.genKeyPair();
    const publicKey = keyPair.getPublic('hex');
    const privateKey = keyPair.getPrivate('hex');

    // Create DID from public key hash
    const identifier = this._createIdentifier(publicKey);
    const did = `did:gdci:${this.network}:${identifier}`;

    // Create DID Document
    const didDocument = {
      '@context': 'https://www.w3.org/ns/did/v1',
      id: did,
      publicKey: [{
        id: `${did}#key-1`,
        type: 'EcdsaSecp256k1VerificationKey2019',
        controller: did,
        publicKeyHex: publicKey
      }],
      authentication: [`${did}#key-1`],
      created: new Date().toISOString(),
      updated: new Date().toISOString()
    };

    // Register DID (in production: write to blockchain)
    this.registry.set(did, didDocument);

    return {
      did,
      didDocument,
      keyPair: {
        publicKey,
        privateKey // In production: store securely, never transmit
      }
    };
  }

  /**
   * Resolve a DID to its DID Document
   */
  resolveDID(did) {
    const didDocument = this.registry.get(did);
    if (!didDocument) {
      throw new Error(`DID not found: ${did}`);
    }
    return didDocument;
  }

  /**
   * Update DID Document (requires proof of control)
   */
  updateDID(did, updates, privateKey) {
    const didDocument = this.resolveDID(did);

    // Verify ownership by signing a challenge
    const challenge = randomBytes(32).toString('hex');
    const signature = this._sign(challenge, privateKey);

    if (!this._verifySignature(challenge, signature, didDocument.publicKey[0].publicKeyHex)) {
      throw new Error('Unauthorized: Invalid signature');
    }

    // Apply updates
    const updatedDocument = {
      ...didDocument,
      ...updates,
      updated: new Date().toISOString()
    };

    this.registry.set(did, updatedDocument);
    return updatedDocument;
  }

  /**
   * Create identifier from public key
   */
  _createIdentifier(publicKey) {
    const hash = createHash('sha256').update(publicKey).digest('hex');
    return hash.substring(0, 32);
  }

  /**
   * Sign data with private key
   */
  _sign(data, privateKeyHex) {
    const keyPair = ec.keyFromPrivate(privateKeyHex, 'hex');
    const hash = createHash('sha256').update(data).digest('hex');
    const signature = keyPair.sign(hash);
    return signature.toDER('hex');
  }

  /**
   * Verify signature with public key
   */
  _verifySignature(data, signatureHex, publicKeyHex) {
    const keyPair = ec.keyFromPublic(publicKeyHex, 'hex');
    const hash = createHash('sha256').update(data).digest('hex');
    return keyPair.verify(hash, signatureHex);
  }

  /**
   * Export DID registry state (for debugging)
   */
  exportRegistry() {
    return Array.from(this.registry.entries());
  }
}
