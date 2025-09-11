/**
 * Security warning and information component
 */

export function createSecurityWarning() {
    return `
    <div class="security-warning" style="display: none;">
        <div class="security-content">
            <h4>🔒 API Key Security Information</h4>
            <div class="security-text">
                <p><strong>Your API keys are processed securely:</strong></p>
                <ul>
                    <li>✅ <strong>Client-side only</strong> - Keys never sent to our servers</li>
                    <li>✅ <strong>Encrypted storage</strong> - Keys encrypted in your browser</li>
                    <li>✅ <strong>Auto-expiry</strong> - Keys automatically deleted after 24 hours</li>
                    <li>✅ <strong>Session-based</strong> - Option to keep keys only for current session</li>
                </ul>
                <p><strong>Security Recommendations:</strong></p>
                <ul>
                    <li>🔐 Use API keys with minimal required permissions</li>
                    <li>⏱️ Use session-only mode for maximum security</li>
                    <li>🗑️ Clear keys when finished working</li>
                    <li>💻 Avoid using on shared computers</li>
                </ul>
                <p><strong>Most Secure Options:</strong></p>
                <ul>
                    <li>🏠 Use <strong>Local</strong> or <strong>Ollama</strong> providers (no API keys needed)</li>
                    <li>🔒 Run your own server proxy for API key management</li>
                    <li>🌐 Use browser extensions for secure key management</li>
                </ul>
            </div>
            <div class="security-actions">
                <button class="btn-small security-btn" onclick="window.app.clearAllApiKeys()">🗑️ Clear All Keys</button>
                <button class="btn-small security-btn" onclick="window.app.toggleSecurityWarning()">Close</button>
            </div>
        </div>
    </div>`;
}

export const securityWarningStyles = `
.security-warning {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.security-content {
    background: white;
    border-radius: 12px;
    padding: 30px;
    max-width: 600px;
    max-height: 80vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}

.security-content h4 {
    margin: 0 0 20px 0;
    color: #2d3748;
    font-size: 1.3rem;
}

.security-text {
    margin-bottom: 20px;
    line-height: 1.6;
}

.security-text ul {
    margin: 10px 0 10px 20px;
}

.security-text li {
    margin: 5px 0;
}

.security-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
}

.btn-small {
    padding: 8px 16px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
}

.security-btn {
    background: #667eea;
    color: white;
    transition: background 0.2s ease;
}

.security-btn:hover {
    background: #5a6fd8;
}

.key-input-container {
    position: relative;
}

.key-toggle {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    font-size: 16px;
    opacity: 0.6;
    transition: opacity 0.2s ease;
}

.key-toggle:hover {
    opacity: 1;
}

.storage-options {
    margin-top: 10px;
    display: flex;
    gap: 10px;
    align-items: center;
    font-size: 14px;
}

.storage-toggle {
    display: flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 4px;
    transition: background 0.2s ease;
}

.storage-toggle:hover {
    background: rgba(0,0,0,0.05);
}

.storage-toggle input[type="radio"] {
    margin: 0;
    width: auto;
}

.security-info-btn {
    background: #48bb78;
    color: white;
    border: none;
    padding: 4px 8px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    margin-left: 10px;
}

.security-info-btn:hover {
    background: #38a169;
}

.key-status {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    margin-top: 5px;
    opacity: 0.8;
}

.key-status.stored {
    color: #48bb78;
}

.key-status.session {
    color: #667eea;
}
`;