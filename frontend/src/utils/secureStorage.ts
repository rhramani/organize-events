// Secure LocalStorage Wrapper Utilities
// Obfuscates stored strings to prevent plain text inspection or manipulation in browser DevTools.

const SECURE_PREFIX = "EPSEC_";

/**
 * Securely store a key-value pair in localStorage
 */
export const secureSetItem = (key: string, value: any): void => {
  try {
    if (typeof window === 'undefined') return;
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    
    // Obfuscate: encode Component to base64, then reverse the string characters
    const base64Str = window.btoa(encodeURIComponent(stringValue));
    const reversedBase64 = base64Str.split('').reverse().join('');
    
    const securedPayload = SECURE_PREFIX + reversedBase64;
    localStorage.setItem(key, securedPayload);
  } catch (error) {
    console.error(`SecureStorage: Failed to set item for key "${key}"`, error);
  }
};

/**
 * Securely retrieve and decode a key from localStorage
 */
export const secureGetItem = (key: string): any => {
  try {
    if (typeof window === 'undefined') return null;
    const storedValue = localStorage.getItem(key);
    if (!storedValue) return null;

    // Check if item contains the secure prefix
    if (storedValue.startsWith(SECURE_PREFIX)) {
      const payloadStr = storedValue.substring(SECURE_PREFIX.length);
      const originalBase64 = payloadStr.split('').reverse().join('');
      const decodedStr = decodeURIComponent(window.atob(originalBase64));

      try {
        return JSON.parse(decodedStr);
      } catch (e) {
        return decodedStr;
      }
    }

    // Fallback if data is stored in legacy plaintext format
    try {
      return JSON.parse(storedValue);
    } catch (e) {
      return storedValue;
    }
  } catch (error) {
    return null;
  }
};

/**
 * Convenience helper to securely retrieve the JWT token as a string
 */
export const secureGetToken = (): string | null => {
  const token = secureGetItem('token');
  if (typeof token === 'string' && token !== 'undefined' && token !== 'null' && token.trim() !== '') {
    return token;
  }
  return null;
};
