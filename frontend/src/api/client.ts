const API_BASE = (import.meta as any).env?.VITE_API_URL || 'https://project-mentor-backend.apkavin483.workers.dev/api/v1';

class ApiClient {
  private getHeaders(): HeadersInit {
    const token = localStorage.getItem('project_mentor_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const headers = { ...this.getHeaders(), ...(options.headers || {}) };

    const res = await fetch(url, { ...options, headers });
    
    // Check if unauthorized or token expired
    if (res.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/demo-login')) {
      localStorage.removeItem('project_mentor_token');
      localStorage.removeItem('project_mentor_user');
      window.dispatchEvent(new Event('auth-expired'));
    }

    if (!res.ok) {
      let errorMessage = 'An error occurred';
      try {
        const errorData = await res.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch {
        errorMessage = await res.text() || res.statusText;
      }
      throw new Error(errorMessage);
    }

    // Check for file exports or empty responses
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/html') || contentType.includes('text/markdown')) {
      return (await res.text()) as any;
    }

    return res.json();
  }

  // Auth Endpoints
  async register(data: any) {
    return this.request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) });
  }

  async login(credentials: { email: string; password?: string }) {
    return this.request<any>('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
  }

  async demoLogin(role: 'student' | 'mentor' | 'admin') {
    return this.request<any>('/auth/demo-login', { method: 'POST', body: JSON.stringify({ role }) });
  }

  async getMe() {
    return this.request<any>('/auth/me');
  }

  // Projects Endpoints
  async getProjects() {
    return this.request<{ projects: any[] }>('/projects');
  }

  async getProject(id: string) {
    return this.request<{ project: any }>(`/projects/${id}`);
  }

  async createProject(data: any) {
    return this.request<{ project: any }>('/projects', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateProject(id: string, data: any) {
    return this.request<{ project: any }>(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  async getProjectStats(id: string) {
    return this.request<{ stats: any }>(`/projects/${id}/stats`);
  }

  // AI Mentor Endpoints
  async refineIdea(id: string) {
    return this.request<{ refinement: any }>(`/projects/${id}/refine-idea`, { method: 'POST' });
  }

  async getFeasibility(id: string) {
    return this.request<{ feasibility: any }>(`/projects/${id}/feasibility`, { method: 'POST' });
  }

  async recommendTech(id: string) {
    return this.request<{ recommendations: any }>(`/projects/${id}/recommend-tech`, { method: 'POST' });
  }

  // Planning Endpoints
  async generatePlan(id: string) {
    return this.request<{ plan: any }>(`/projects/${id}/generate-plan`, { method: 'POST' });
  }

  async applyPlan(id: string, milestones: any[]) {
    return this.request<any>(`/projects/${id}/apply-plan`, { method: 'POST', body: JSON.stringify({ milestones }) });
  }

  async getMilestones(projectId: string) {
    return this.request<{ milestones: any[] }>(`/projects/${projectId}/milestones`);
  }

  async getTasks(projectId: string) {
    return this.request<{ tasks: any[] }>(`/projects/${projectId}/tasks`);
  }

  async createTask(projectId: string, task: any) {
    return this.request<{ task: any }>(`/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(task) });
  }

  async updateTask(taskId: string, updates: any) {
    return this.request<{ task: any }>(`/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify(updates) });
  }

  async deleteTask(taskId: string) {
    return this.request<any>(`/tasks/${taskId}`, { method: 'DELETE' });
  }

  // AI Chat Endpoints
  async getConversations(projectId: string) {
    return this.request<{ conversations: any[] }>(`/projects/${projectId}/conversations`);
  }

  async createConversation(projectId: string, title?: string) {
    return this.request<{ conversation: any }>(`/projects/${projectId}/conversations`, {
      method: 'POST',
      body: JSON.stringify({ title })
    });
  }

  async getMessages(conversationId: string) {
    return this.request<{ messages: any[] }>(`/conversations/${conversationId}/messages`);
  }

  async sendMessage(conversationId: string, content: string) {
    return this.request<{ user_message: any; assistant_message: any }>(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
  }

  async sendFeedback(messageId: string, rating: number, feedbackText?: string) {
    return this.request<any>('/feedback', {
      method: 'POST',
      body: JSON.stringify({ message_id: messageId, rating, feedback_text: feedbackText })
    });
  }

  // Artefacts & Docs Endpoints
  async getArtefacts(projectId: string) {
    return this.request<{ artefacts: any[] }>(`/projects/${projectId}/artefacts`);
  }

  async getArtefact(artefactId: string) {
    return this.request<{ artefact: any }>(`/artefacts/${artefactId}`);
  }

  async createArtefact(projectId: string, data: { type: string; title?: string; generate_ai?: boolean; custom_content?: string }) {
    return this.request<{ artefact: any }>(`/projects/${projectId}/artefacts`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateArtefact(artefactId: string, updates: { content?: string; title?: string; change_note?: string; status?: string }) {
    return this.request<any>(`/artefacts/${artefactId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  async getArtefactVersions(artefactId: string) {
    return this.request<{ versions: any[] }>(`/artefacts/${artefactId}/versions`);
  }

  async exportArtefact(artefactId: string, format: 'markdown' | 'html') {
    return this.request<string>(`/artefacts/${artefactId}/export`, {
      method: 'POST',
      body: JSON.stringify({ format })
    });
  }

  // Reviews Endpoints
  async getMentors() {
    return this.request<{ mentors: any[] }>('/mentors');
  }

  async submitForReview(projectId: string, data: { mentor_id?: string; artefact_id?: string; note?: string }) {
    return this.request<any>(`/projects/${projectId}/submit-review`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async getArtefactReviews(artefactId: string) {
    return this.request<{ reviews: any[] }>(`/artefacts/${artefactId}/reviews`);
  }

  async postReviewDecision(artefactId: string, data: { comment: string; decision: 'approved' | 'changes_requested' | 'reviewed' }) {
    return this.request<any>(`/artefacts/${artefactId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Admin Endpoints
  async getAdminUsers() {
    return this.request<{ users: any[] }>('/admin/users');
  }

  async updateAdminUser(userId: string, data: { role?: string; status?: string }) {
    return this.request<any>(`/admin/users/${userId}/role`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  async getAdminAuditLogs() {
    return this.request<{ logs: any[] }>('/admin/audit-logs');
  }

  async getAdminMetrics() {
    return this.request<{ metrics: any }>('/admin/metrics');
  }

  // Health
  async checkHealth() {
    return this.request<any>('/health');
  }
}

export const api = new ApiClient();
