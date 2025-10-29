/// <reference types="node" />
// CryptoUtil supports both server (Node crypto) and a lightweight
// browser fallback. The browser fallback is insecure and intended only
// for local development.
let nodeCrypto: typeof import('crypto') | null = null
try {
    // require only when available (server)
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    nodeCrypto = require('crypto') as typeof import('crypto')
} catch (e) {
    nodeCrypto = null
}

export class CryptoUtil {
    private static instance: CryptoUtil;
    private readonly keyPair: { publicKey: string; privateKey: string };
    private readonly isServer: boolean;

    private constructor() {
        this.isServer = typeof window === 'undefined' && nodeCrypto !== null;

        if (this.isServer && nodeCrypto) {
            // Generate RSA key pair on the server
            const { publicKey, privateKey } = nodeCrypto.generateKeyPairSync('rsa', {
                modulusLength: 2048,
                publicKeyEncoding: {
                    type: 'spki',
                    format: 'pem'
                },
                privateKeyEncoding: {
                    type: 'pkcs8',
                    format: 'pem'
                }
            });
            this.keyPair = { publicKey, privateKey };
        } else {
            // Browser fallback: no real keys
            this.keyPair = { publicKey: '', privateKey: '' };
            if (typeof window !== 'undefined') {
                // eslint-disable-next-line no-console
                console.warn('CryptoUtil: running in browser - using insecure fallback (plaintext votes).');
            }
        }
    }

    public static getInstance(): CryptoUtil {
        if (!CryptoUtil.instance) {
            CryptoUtil.instance = new CryptoUtil();
        }
        return CryptoUtil.instance;
    }

    public encryptVote(vote: object): string {
        if (this.isServer && nodeCrypto) {
            const buffer = Buffer.from(JSON.stringify(vote));
            const encrypted = nodeCrypto.publicEncrypt(
                {
                    key: this.keyPair.publicKey,
                    padding: nodeCrypto.constants.RSA_PKCS1_OAEP_PADDING,
                    oaepHash: 'sha256'
                },
                buffer
            );
            return encrypted.toString('base64');
        }

        // Browser fallback: store as JSON (insecure)
        return JSON.stringify(vote);
    }

    public decryptVote(encryptedVote: string): object {
        if (this.isServer && nodeCrypto) {
            const buffer = Buffer.from(encryptedVote, 'base64');
            const decrypted = nodeCrypto.privateDecrypt(
                {
                    key: this.keyPair.privateKey,
                    padding: nodeCrypto.constants.RSA_PKCS1_OAEP_PADDING,
                    oaepHash: 'sha256'
                },
                buffer
            );
            return JSON.parse(decrypted.toString());
        }

        // Browser fallback: parse JSON
        return JSON.parse(encryptedVote);
    }

    // Only expose public key for encryption
    public getPublicKey(): string {
        return this.keyPair.publicKey;
    }

    // Method to verify admin access
    public verifyAdminAccess(adminKey: string): boolean {
        if (this.isServer) return adminKey === this.keyPair.privateKey;
        return false;
    }

    // Get private key for admin operations
    public getPrivateKey(): string {
        return this.keyPair.privateKey;
    }
}