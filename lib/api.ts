const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// API Client class
class APIClient {
  constructor() {
    this.baseURL = API_URL;
    this.token = null;
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  getToken() {
    if (this.token) return this.token;
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }

  async request(endpoint: string, options: RequestInit = {}) {
    const token = this.getToken();
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Something went wrong');
    }

    return data;
  }

  // Auth methods
  async register(name: string, email: string, password: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  }

  async login(email: string, password: string) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (data.token) {
      this.setToken(data.token);
    }
    
    return data;
  }

  async getProfile() {
    return this.request('/auth/me');
  }

  logout() {
    this.clearToken();
  }

  // Resume methods
  async createResume(resumeData: any) {
    return this.request('/resume', {
      method: 'POST',
      body: JSON.stringify(resumeData),
    });
  }

  async getResumes() {
    return this.request('/resume');
  }

  async getResume(id: string) {
    return this.request(`/resume/${id}`);
  }

  async updateResume(id: string, resumeData: any) {
    return this.request(`/resume/${id}`, {
      method: 'PUT',
      body: JSON.stringify(resumeData),
    });
  }

  async deleteResume(id: string) {
    return this.request(`/resume/${id}`, {
      method: 'DELETE',
    });
  }

  async generateResumeWithAI(resumeText: string, jobDescription: string, role?: string) {
    return this.request('/resume/generate', {
      method: 'POST',
      body: JSON.stringify({ resumeText, jobDescription, role }),
    });
  }

  async regenerateResume(id: string) {
    return this.request(`/resume/regenerate/${id}`, {
      method: 'POST',
    });
  }
}

export const apiClient = new APIClient();
