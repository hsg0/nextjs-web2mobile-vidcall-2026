/**
 * API Client for Backend Communication
 * Web routes use cookie-based auth at /api/web/*
 * 
 * Uses relative paths so requests go through Next.js rewrites (proxy)
 * This avoids cross-origin cookie issues in development
 */

/**
 * Base fetch wrapper with error handling and credentials
 */
async function fetchAPI(endpoint, options = {}) {
  // Use relative path - Next.js rewrites will proxy to backend
  const url = endpoint;
  
  const config = {
    credentials: 'include', // Include cookies for auth
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.message || 'API request failed');
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

/**
 * Web Auth API
 * Base: /api/web/auth
 */
export const authAPI = {
  async register(userData) {
    return fetchAPI('/api/web/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async login(email, password) {
    return fetchAPI('/api/web/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async logout() {
    return fetchAPI('/api/web/auth/logout', {
      method: 'POST',
    });
  },

  async getProfile() {
    return fetchAPI('/api/web/auth/profile');
  },

  async forgotPassword(email) {
    return fetchAPI('/api/web/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(email, otp, newPassword) {
    return fetchAPI('/api/web/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    });
  },
};

/**
 * Web Calls API
 * Base: /api/web/calls
 */
export const callsAPI = {
  /**
   * List available mobile users to call
   */
  async listMobileUsers(onlineOnly = false) {
    const query = onlineOnly ? '?online=true' : '';
    return fetchAPI(`/api/web/calls/mobile-users${query}`);
  },

  /**
   * Search for mobile user by ID or email
   */
  async searchUser(searchValue) {
    const isEmail = searchValue.includes('@');
    const query = isEmail 
      ? `?email=${encodeURIComponent(searchValue)}`
      : `?mobileUserId=${encodeURIComponent(searchValue)}`;
    return fetchAPI(`/api/web/calls/search${query}`);
  },

  /**
   * Initiate a call to a mobile user
   * @param {Object} params - { mobileUserId } OR { email }
   */
  async initiate(params) {
    return fetchAPI('/api/web/calls/initiate', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  /**
   * Get call details
   */
  async get(callId) {
    return fetchAPI(`/api/web/calls/${callId}`);
  },

  /**
   * End an ongoing call
   */
  async end(callId) {
    return fetchAPI(`/api/web/calls/${callId}/end`, {
      method: 'POST',
    });
  },

  /**
   * Mark call as missed (timeout)
   */
  async miss(callId) {
    return fetchAPI(`/api/web/calls/${callId}/miss`, {
      method: 'POST',
    });
  },

  /**
   * Get call history
   */
  async history(options = {}) {
    const params = new URLSearchParams();
    if (options.limit) params.append('limit', options.limit);
    if (options.skip) params.append('skip', options.skip);
    if (options.status) params.append('status', options.status);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return fetchAPI(`/api/web/calls/history${query}`);
  },
};

/**
 * Token API
 * Base: /api/web/token
 */
export const tokenAPI = {
  async generateRtc(channelName, uid, role = 'publisher') {
    return fetchAPI('/api/web/token/rtc', {
      method: 'POST',
      body: JSON.stringify({ channelName, uid, role }),
    });
  },
};

export default {
  auth: authAPI,
  calls: callsAPI,
  token: tokenAPI,
};
