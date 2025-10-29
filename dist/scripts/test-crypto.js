"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const CryptoUtil_1 = require("../lib/services/CryptoUtil");
async function runTest() {
    try {
        const cryptoUtil = CryptoUtil_1.CryptoUtil.getInstance();
        const sampleVote = { voterId: 'voter-1', candidateId: 'candidate-A', timestamp: Date.now() };
        console.log('Sample vote:', sampleVote);
        const encrypted = cryptoUtil.encryptVote(sampleVote);
        console.log('Encrypted vote (base64):', encrypted);
        const decrypted = cryptoUtil.decryptVote(encrypted);
        console.log('Decrypted vote:', decrypted);
        console.log('Public key (short):', cryptoUtil.getPublicKey().slice(0, 60) + '...');
        // Verify admin access check
        const adminOk = cryptoUtil.verifyAdminAccess(cryptoUtil.getPublicKey());
        console.log('verifyAdminAccess called with publicKey (should be false):', adminOk);
    }
    catch (err) {
        console.error('Error during crypto test:', err);
        process.exitCode = 1;
    }
}
runTest();
