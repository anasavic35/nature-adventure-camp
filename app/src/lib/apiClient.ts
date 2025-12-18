const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiClient {
    private baseUrl: string;
    private authToken: string | null = null;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
        // Try to get token from localStorage
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('api_auth_token');
            if (token) {
                this.authToken = token;
            }
        }
    }

    setAuthToken(token: string | null) {
        this.authToken = token;
        // Store in localStorage for persistence
        if (typeof window !== 'undefined') {
            if (token) {
                localStorage.setItem('api_auth_token', token);
            } else {
                localStorage.removeItem('api_auth_token');
            }
        }
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options.headers as Record<string, string> || {}),
        };

        if (this.authToken) {
            headers['Authorization'] = `Bearer ${this.authToken}`;
        }

        const response = await fetch(url, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(error.error || `HTTP error! status: ${response.status}`);
        }

        return response.json();
    }

    // Auth methods
    async signIn(email: string, password: string) {
        const result = await this.request<{ user: any; session: any }>('/auth/signin', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        if (result.session?.access_token) {
            this.setAuthToken(result.session.access_token);
        }
        return result;
    }

    async getSession() {
        return this.request<{ user: any; session: any }>('/auth/session', {
            method: 'GET',
        });
    }

    async signOut() {
        const result = await this.request<{ message: string }>('/auth/signout', {
            method: 'POST',
        });
        this.setAuthToken(null);
        return result;
    }

    // Tours
    async getTours() {
        return this.request<any[]>('/tours');
    }

    async getTour(id: string) {
        return this.request<any>(`/tours/${id}`);
    }

    async createTour(tour: any) {
        return this.request<any>('/tours', {
            method: 'POST',
            body: JSON.stringify(tour),
        });
    }

    async updateTour(id: string, tour: any) {
        return this.request<any>(`/tours/${id}`, {
            method: 'PUT',
            body: JSON.stringify(tour),
        });
    }

    async deleteTour(id: string) {
        return this.request<{ message: string }>(`/tours/${id}`, {
            method: 'DELETE',
        });
    }

    // Activities
    async getActivities() {
        return this.request<any[]>('/activities');
    }

    async getActivity(id: string) {
        return this.request<any>(`/activities/${id}`);
    }

    async createActivity(activity: any) {
        return this.request<any>('/activities', {
            method: 'POST',
            body: JSON.stringify(activity),
        });
    }

    async updateActivity(id: string, activity: any) {
        return this.request<any>(`/activities/${id}`, {
            method: 'PUT',
            body: JSON.stringify(activity),
        });
    }

    async deleteActivity(id: string) {
        return this.request<{ message: string }>(`/activities/${id}`, {
            method: 'DELETE',
        });
    }

    // Tags
    async getTags() {
        return this.request<any[]>('/tags');
    }

    async createTag(tag: any) {
        return this.request<any>('/tags', {
            method: 'POST',
            body: JSON.stringify(tag),
        });
    }

    async updateTag(id: string, tag: any) {
        return this.request<any>(`/tags/${id}`, {
            method: 'PUT',
            body: JSON.stringify(tag),
        });
    }

    async deleteTag(id: string) {
        return this.request<{ message: string }>(`/tags/${id}`, {
            method: 'DELETE',
        });
    }

    // FAQ
    async getFAQs() {
        return this.request<any[]>('/faq');
    }

    async createFAQ(faq: any) {
        return this.request<any>('/faq', {
            method: 'POST',
            body: JSON.stringify(faq),
        });
    }

    async updateFAQ(id: string, faq: any) {
        return this.request<any>(`/faq/${id}`, {
            method: 'PUT',
            body: JSON.stringify(faq),
        });
    }

    async deleteFAQ(id: string) {
        return this.request<{ message: string }>(`/faq/${id}`, {
            method: 'DELETE',
        });
    }

    // Team
    async getTeam() {
        return this.request<any[]>('/team');
    }

    async createTeamMember(member: any) {
        return this.request<any>('/team', {
            method: 'POST',
            body: JSON.stringify(member),
        });
    }

    async updateTeamMember(id: string, member: any) {
        return this.request<any>(`/team/${id}`, {
            method: 'PUT',
            body: JSON.stringify(member),
        });
    }

    async deleteTeamMember(id: string) {
        return this.request<{ message: string }>(`/team/${id}`, {
            method: 'DELETE',
        });
    }

    // Values
    async getValues() {
        return this.request<any[]>('/values');
    }

    async createValue(value: any) {
        return this.request<any>('/values', {
            method: 'POST',
            body: JSON.stringify(value),
        });
    }

    async updateValue(id: string, value: any) {
        return this.request<any>(`/values/${id}`, {
            method: 'PUT',
            body: JSON.stringify(value),
        });
    }

    async deleteValue(id: string) {
        return this.request<{ message: string }>(`/values/${id}`, {
            method: 'DELETE',
        });
    }

    // Storage
    async uploadFile(file: File, bucket: string, path: string) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('bucket', bucket);
        formData.append('path', path);

        const headers: HeadersInit = {};
        if (this.authToken) {
            headers['Authorization'] = `Bearer ${this.authToken}`;
        }

        const response = await fetch(`${this.baseUrl}/storage/upload`, {
            method: 'POST',
            headers,
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(error.error || `HTTP error! status: ${response.status}`);
        }

        return response.json();
    }

    async deleteFile(bucket: string, path: string) {
        return this.request<{ message: string }>('/storage/delete', {
            method: 'DELETE',
            body: JSON.stringify({ bucket, path }),
        });
    }

    // List files in a bucket
    async listFiles(bucket: string, path: string = '', limit: number = 100, offset: number = 0) {
        return this.request<any[]>(`/storage/list?bucket=${bucket}&path=${encodeURIComponent(path)}&limit=${limit}&offset=${offset}`);
    }

    // Get public URL for a file
    async getFileUrl(bucket: string, path: string) {
        return this.request<{ url: string }>(`/storage/url?bucket=${bucket}&path=${encodeURIComponent(path)}`);
    }
}

export const apiClient = new ApiClient(API_BASE_URL);

