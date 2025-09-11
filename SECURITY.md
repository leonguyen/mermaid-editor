# API Key Security Implementation

## 🔒 Security Overview

The mermaid diagram generator now implements comprehensive security measures to protect your API keys. **Your API keys are never sent to our servers** - all processing happens in your browser.

## 🛡️ Security Features

### 1. **Client-Side Only Processing**
- ✅ API keys never leave your browser
- ✅ No server-side storage or transmission
- ✅ All AI processing happens directly with provider APIs
- ✅ Open-source code for full transparency

### 2. **Encrypted Local Storage**
- 🔐 **AES-GCM encryption** with 256-bit keys
- 🔐 **PBKDF2 key derivation** with 100,000 iterations
- 🔐 **Random salt and IV** for each encryption
- 🔐 **Automatic expiration** after 24 hours

### 3. **Storage Options**
- 🔓 **Session Only** (recommended): Keys stored only in memory, lost on page refresh
- 🔒 **Remember (24h)**: Keys encrypted and stored locally, auto-expire in 24 hours

### 4. **User Controls**
- 👁️ **Visibility Toggle**: Show/hide API keys
- 🗑️ **Clear All Keys**: One-click removal of all stored keys
- ⚙️ **Storage Mode**: Choose session-only or persistent per provider
- ℹ️ **Status Indicators**: Visual feedback on storage status

### 5. **Security Information Modal**
- 📖 Detailed security information
- 💡 Best practice recommendations
- 🔧 Alternative secure options

## 🚀 How It Works

### Encryption Process
```javascript
1. User enters API key
2. Key encrypted using AES-GCM with random salt
3. Encrypted data stored in localStorage
4. Original key cleared from memory
```

### Retrieval Process
```javascript
1. User needs API key for request
2. Encrypted data retrieved from storage
3. Data decrypted using same password
4. Plain key used for API request
5. Key cleared from memory after use
```

### Session-Only Mode
```javascript
1. User enters API key
2. Key stored in JavaScript variable only
3. Key lost when page refreshes/closes
4. Maximum security option
```

## 🔐 Security Levels

### Maximum Security (Recommended)
1. **Use Session-Only mode** for all providers
2. **Clear keys** when finished working
3. **Use Local/Ollama** providers when possible (no API keys needed)
4. **Don't use on shared computers**

### Balanced Security
1. **Use 24h storage** for convenience
2. **Clear keys** periodically
3. **Monitor key status** indicators
4. **Use minimal permission keys**

### Enterprise Security
1. **Run your own server proxy** for API key management
2. **Use browser extensions** for secure key storage
3. **Implement SSO** with API key management
4. **Use Local/Ollama** for sensitive work

## 🛠️ Technical Implementation

### Encryption Specification
- **Algorithm**: AES-GCM (Galois/Counter Mode)
- **Key Size**: 256 bits
- **Key Derivation**: PBKDF2 with SHA-256
- **Iterations**: 100,000
- **Salt**: 16 random bytes per encryption
- **IV**: 12 random bytes per encryption

### Browser Compatibility
- ✅ **Chrome**: Full support
- ✅ **Firefox**: Full support  
- ✅ **Safari**: Full support
- ✅ **Edge**: Full support
- ❌ **Internet Explorer**: Not supported (uses Web Crypto API)

## 🚨 Security Considerations

### What We Protect Against
- ✅ **Server-side data breaches**: Keys never sent to our servers
- ✅ **Network interception**: Keys encrypted before storage
- ✅ **Casual access**: Keys hidden by default
- ✅ **Persistent exposure**: Auto-expiration after 24 hours

### What We Don't Protect Against
- ❌ **Malicious browser extensions**: Can access DOM/localStorage
- ❌ **Compromised local machine**: Malware can access browser data
- ❌ **Shoulder surfing**: Visible when user chooses to show keys
- ❌ **Browser dev tools**: Technical users can inspect memory

### Additional Security Recommendations

#### For Individual Users
1. **Keep browsers updated** for latest security patches
2. **Use reputable browser extensions** only
3. **Log out of API provider accounts** when not needed
4. **Monitor API usage** in provider dashboards
5. **Rotate API keys** regularly

#### For Organizations
1. **Implement API key rotation** policies
2. **Use dedicated service accounts** with minimal permissions
3. **Monitor API usage** and set up alerts
4. **Consider server-side proxy** for key management
5. **Audit browser extensions** on work machines

## 🔄 Best Practices

### API Key Management
- 🔑 **Create dedicated keys** for this application
- 🔑 **Use minimal required permissions**
- 🔑 **Set spending limits** where available
- 🔑 **Monitor usage** in provider dashboards
- 🔑 **Rotate keys** regularly (monthly/quarterly)

### Daily Usage
- 💻 **Start with session-only** mode
- 💻 **Clear keys** when finished
- 💻 **Check status** indicators
- 💻 **Use security info** button for guidance
- 💻 **Avoid shared computers** when possible

### Provider-Specific Tips

#### OpenAI
- Set up **usage limits** in OpenAI dashboard
- Use **project-specific keys** when available
- Monitor **token usage** regularly

#### Claude (Anthropic)
- Enable **spend notifications** 
- Use **workspaces** for organization
- Monitor **message limits**

#### DeepSeek
- Set **balance alerts**
- Use **API quotas** to limit exposure
- Monitor **request patterns**

## 🆘 Security Issues

If you discover a security issue, please:

1. **Don't use the application** until resolved
2. **Clear all stored keys** immediately
3. **Rotate API keys** with providers
4. **Report the issue** via GitHub Issues
5. **Monitor API usage** for unauthorized access

## 🔗 Additional Resources

- [Web Crypto API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [OWASP Client-Side Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)
- [OpenAI API Security Best Practices](https://platform.openai.com/docs/guides/safety-best-practices)
- [Anthropic API Security](https://docs.anthropic.com/claude/docs/api-security)

---

**Remember**: The most secure option is to use **Local** or **Ollama** providers, which don't require API keys at all!