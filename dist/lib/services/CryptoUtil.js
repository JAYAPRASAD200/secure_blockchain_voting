"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CryptoUtil = void 0;
/// <reference types="node" />
const crypto_1 = __importDefault(require("crypto"));
class CryptoUtil {
    constructor() {
        // Generate RSA key pair
        const { publicKey, privateKey } = crypto_1.default.generateKeyPairSync('rsa', {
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
    }
    static getInstance() {
        if (!CryptoUtil.instance) {
            CryptoUtil.instance = new CryptoUtil();
        }
        return CryptoUtil.instance;
    }
    encryptVote(vote) {
        const buffer = Buffer.from(JSON.stringify(vote));
        const encrypted = crypto_1.default.publicEncrypt({
            key: this.keyPair.publicKey,
            padding: crypto_1.default.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha256'
        }, buffer);
        return encrypted.toString('base64');
    }
    decryptVote(encryptedVote) {
        const buffer = Buffer.from(encryptedVote, 'base64');
        const decrypted = crypto_1.default.privateDecrypt({
            key: this.keyPair.privateKey,
            padding: crypto_1.default.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha256'
        }, buffer);
        return JSON.parse(decrypted.toString());
    }
    // Only expose public key for encryption
    getPublicKey() {
        return this.keyPair.publicKey;
    }
    // Method to verify admin access
    verifyAdminAccess(adminKey) {
        return adminKey === this.keyPair.privateKey;
    }
}
exports.CryptoUtil = CryptoUtil;
