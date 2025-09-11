/**
 * Secure storage utility for API keys
 * Provides encrypted local storage with automatic expiration
 */

class SecureStorage {
    constructor() {
        this.keyPrefix = 'mermaid_secure_';
        this.defaultTTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
    }

    /**
     * Simple encryption using Web Crypto API
     * Note: This is obfuscation, not true encryption since key is in code
     * For true security, use server-side proxy or browser extension
     */
    async encrypt(text, password = 'mermaid-diagram-generator-key') {
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        
        // Create a key from password
        const keyMaterial = await window.crypto.subtle.importKey(
            'raw',
            encoder.encode(password),
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );

        // Generate salt
        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        
        // Derive key
        const key = await window.crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000,
                hash: 'SHA-256',
            },
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt']
        );

        // Generate IV
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        
        // Encrypt
        const encrypted = await window.crypto.subtle.encrypt(
            { name: 'AES-GCM', iv: iv },
            key,
            data
        );

        // Combine salt, iv, and encrypted data
        const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
        combined.set(salt);
        combined.set(iv, salt.length);
        combined.set(new Uint8Array(encrypted), salt.length + iv.length);

        // Convert to base64
        return btoa(String.fromCharCode.apply(null, combined));
    }

    /**
     * Decrypt encrypted text
     */
    async decrypt(encryptedText, password = 'mermaid-diagram-generator-key') {
        try {
            const encoder = new TextEncoder();
            const decoder = new TextDecoder();
            
            // Convert from base64
            const combined = new Uint8Array(
                atob(encryptedText).split('').map(char => char.charCodeAt(0))
            );

            // Extract salt, iv, and encrypted data
            const salt = combined.slice(0, 16);
            const iv = combined.slice(16, 28);
            const encrypted = combined.slice(28);

            // Create key from password
            const keyMaterial = await window.crypto.subtle.importKey(
                'raw',
                encoder.encode(password),
                { name: 'PBKDF2' },
                false,
                ['deriveBits', 'deriveKey']
            );

            // Derive key
            const key = await window.crypto.subtle.deriveKey(
                {
                    name: 'PBKDF2',
                    salt: salt,
                    iterations: 100000,
                    hash: 'SHA-256',
                },
                keyMaterial,
                { name: 'AES-GCM', length: 256 },
                false,
                ['decrypt']
            );

            // Decrypt
            const decrypted = await window.crypto.subtle.decrypt(
                { name: 'AES-GCM', iv: iv },
                key,
                encrypted
            );

            return decoder.decode(decrypted);
        } catch (error) {
            console.warn('Decryption failed:', error);
            return null;
        }
    }

    /**
     * Store encrypted API key with expiration
     */
    async storeApiKey(provider, apiKey, ttl = this.defaultTTL) {
        if (!apiKey || apiKey.trim() === '') {
            this.removeApiKey(provider);
            return;
        }

        const data = {
            key: apiKey,
            timestamp: Date.now(),
            expires: Date.now() + ttl
        };

        try {
            const encrypted = await this.encrypt(JSON.stringify(data));
            localStorage.setItem(`${this.keyPrefix}${provider}`, encrypted);
            return true;
        } catch (error) {
            console.warn('Failed to store API key:', error);
            return false;
        }
    }

    /**
     * Retrieve and decrypt API key
     */
    async getApiKey(provider) {
        try {
            const encrypted = localStorage.getItem(`${this.keyPrefix}${provider}`);
            if (!encrypted) return null;

            const decryptedStr = await this.decrypt(encrypted);
            if (!decryptedStr) return null;

            const data = JSON.parse(decryptedStr);
            
            // Check expiration
            if (Date.now() > data.expires) {
                this.removeApiKey(provider);
                return null;
            }

            return data.key;
        } catch (error) {
            console.warn('Failed to retrieve API key:', error);
            this.removeApiKey(provider);
            return null;
        }
    }

    /**
     * Remove stored API key
     */
    removeApiKey(provider) {
        localStorage.removeItem(`${this.keyPrefix}${provider}`);
    }

    /**
     * Clear all stored API keys
     */
    clearAllKeys() {
        const keys = Object.keys(localStorage).filter(key => 
            key.startsWith(this.keyPrefix)
        );
        keys.forEach(key => localStorage.removeItem(key));
    }

    /**
     * Get list of providers with stored keys
     */
    getStoredProviders() {
        const keys = Object.keys(localStorage).filter(key => 
            key.startsWith(this.keyPrefix)
        );
        return keys.map(key => key.replace(this.keyPrefix, ''));
    }

    /**
     * Check if key exists and is not expired
     */
    async hasValidKey(provider) {
        const key = await this.getApiKey(provider);
        return key !== null && key.trim() !== '';
    }
}

export const secureStorage = new SecureStorage();