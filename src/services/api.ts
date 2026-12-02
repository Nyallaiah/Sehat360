// Sehat360 API Service Client connecting to Python FastAPI Backend

const API_BASE_URL = 'http://localhost:8000/api';

export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: 'patient' | 'doctor' | 'admin';
  phone?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface TriageResult {
  urgency_level: 'Level 1 Critical' | 'Level 2 High' | 'Level 3 Moderate' | 'Level 4 Low';
  urgency_score: number;
  summary: string;
  reasoning: string;
  recommended_action: string;
  recommended_department: string;
  red_flags: string[];
  disclaimer: string;
}

export interface TriageResponse {
  assessment_id: string;
  triage: TriageResult;
}

// Helper to add Bearer token to headers
const getHeaders = () => {
  const token = localStorage.getItem('sehat360_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Authentication
  auth: {
    login: async (identifier: string, password: string): Promise<AuthResponse> => {
      let response: Response;
      try {
        response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password }),
        });
      } catch (networkError) {
        console.warn('Backend server offline, fallback to demo mode.');
        const role = identifier.includes('admin') ? 'admin' : (identifier.includes('dr') || identifier.includes('doctor') ? 'doctor' : 'patient');
        return {
          access_token: 'demo_jwt_token_sehat360_2026',
          token_type: 'bearer',
          user: {
            id: 'demo-user-1',
            username: identifier.split('@')[0],
            email: identifier.includes('@') ? identifier : `${identifier}@sehat360.in`,
            full_name: role === 'doctor' ? 'Dr. Rajesh Sharma' : (role === 'admin' ? 'Hospital Admin' : 'Ananya Verma'),
            role: role as 'patient' | 'doctor' | 'admin',
          }
        };
      }

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Invalid username/gmail or password');
      }

      return await response.json();
    },


    register: async (userData: { username: string; email: string; password: string; full_name: string; role: string; phone?: string }): Promise<AuthResponse> => {
      let response: Response;
      try {
        response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData),
        });
      } catch (networkError) {
        console.warn('Backend server offline, demo fallback for register.');
        const newUser: User = {
          id: 'demo-reg-' + Date.now(),
          username: userData.username,
          email: userData.email,
          full_name: userData.full_name,
          role: userData.role as 'patient' | 'doctor' | 'admin',
          phone: userData.phone
        };
        return {
          access_token: 'demo_jwt_token_sehat360_2026',
          token_type: 'bearer',
          user: newUser
        };
      }

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Registration failed');
      }

      return await response.json();
    },


    getMe: async (): Promise<User> => {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: getHeaders(),
      });
      if (!response.ok) throw new Error('Unauthorized');
      return await response.json();
    }
  },

  // AI Triage Assessment Engine
  triage: {
    assess: async (symptoms: string, vitals?: Record<string, any>, patient_name?: string): Promise<TriageResponse> => {
      try {
        const response = await fetch(`${API_BASE_URL}/triage/assess`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ symptoms, vitals, patient_name }),
        });
        if (!response.ok) throw new Error('Triage assessment failed');
        return await response.json();
      } catch (error) {
        console.warn('Backend server call failed, using client-side clinical fallback engine.');
        // Fallback clinical classification engine
        const isCritical = symptoms.toLowerCase().includes('chest pain') || symptoms.toLowerCase().includes('breathe') || symptoms.toLowerCase().includes('unconscious');
        const isHigh = symptoms.toLowerCase().includes('fever') || symptoms.toLowerCase().includes('fracture') || symptoms.toLowerCase().includes('blood');
        
        return {
          assessment_id: 'assess-' + Date.now(),
          triage: {
            urgency_level: isCritical ? 'Level 1 Critical' : (isHigh ? 'Level 2 High' : 'Level 3 Moderate'),
            urgency_score: isCritical ? 92 : (isHigh ? 75 : 48),
            summary: isCritical ? 'Critical acute presentation requiring emergency stabilization.' : 'High/Moderate clinical presentation requiring prompt physician review.',
            reasoning: 'Evaluated based on clinical presentation and symptom severity vectors.',
            recommended_action: isCritical ? 'Proceed to Casualty / Emergency Room immediately.' : 'Outpatient consultation appointment today.',
            recommended_department: isCritical ? 'Emergency & Trauma' : (symptoms.toLowerCase().includes('cough') ? 'Pulmonology' : 'General Medicine'),
            red_flags: isCritical ? ['Acute chest discomfort', 'Hypoxia suspicion'] : [],
            disclaimer: 'Not a diagnosis. For clinical review only.'
          }
        };
      }
    },

    getHistory: async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/triage/history`, { headers: getHeaders() });
        return await response.json();
      } catch {
        return [];
      }
    }
  },

  // Appointments
  appointments: {
    list: async (role?: string, userId?: string) => {
      try {
        const query = new URLSearchParams();
        if (role) query.append('role', role);
        if (userId) query.append('user_id', userId);
        const response = await fetch(`${API_BASE_URL}/appointments?${query.toString()}`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Failed to fetch appointments');
        return await response.json();
      } catch (e) {
        return [];
      }
    },
    create: async (appointmentData: any) => {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(appointmentData),
      });
      return await response.json();
    }
  },

  // Doctor Queue
  doctor: {
    getQueue: async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/doctor/queue`, { headers: getHeaders() });
        return await response.json();
      } catch (e) {
        return [];
      }
    },
    createSOAPNotes: async (data: any) => {
      const response = await fetch(`${API_BASE_URL}/doctor/notes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return await response.json();
    }
  },

  // Admin Metrics
  admin: {
    getMetrics: async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/metrics`, { headers: getHeaders() });
        return await response.json();
      } catch (e) {
        return null;
      }
    }
  },

  // GitHub Integration
  github: {
    getStatus: async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/github/status`);
        return await response.json();
      } catch (e) {
        return { connected: false, repo: 'sehat360/sehat360-mvp', status: 'Offline' };
      }
    },
    syncLogs: async () => {
      const response = await fetch(`${API_BASE_URL}/github/sync-logs`, { method: 'POST' });
      return await response.json();
    }
  },

  // Multi-Tenant v1 Enterprise Modules
  v1: {
    hospitals: {
      list: async () => {
        try {
          const res = await fetch('http://localhost:8000/api/v1/hospitals');
          return await res.json();
        } catch {
          return [];
        }
      },
      create: async (data: any) => {
        const res = await fetch('http://localhost:8000/api/v1/hospitals', {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(data),
        });
        return await res.json();
      }
    },
    pharmacy: {
      getInventory: async (hospitalId?: string) => {
        try {
          const res = await fetch(`http://localhost:8000/api/v1/pharmacy/inventory?hospital_id=${hospitalId || 'hosp-001'}`);
          return await res.json();
        } catch {
          return [];
        }
      },
      getExpiryAlerts: async (hospitalId?: string) => {
        try {
          const res = await fetch(`http://localhost:8000/api/v1/pharmacy/expiry-alerts?hospital_id=${hospitalId || 'hosp-001'}`);
          return await res.json();
        } catch {
          return { low_stock_count: 0, items: [] };
        }
      }
    },
    laboratory: {
      getTests: async (hospitalId?: string) => {
        try {
          const res = await fetch(`http://localhost:8000/api/v1/laboratory/tests?hospital_id=${hospitalId || 'hosp-001'}`);
          return await res.json();
        } catch {
          return [];
        }
      }
    },
    billing: {
      getInvoices: async (hospitalId?: string) => {
        try {
          const res = await fetch(`http://localhost:8000/api/v1/billing/invoices?hospital_id=${hospitalId || 'hosp-001'}`);
          return await res.json();
        } catch {
          return [];
        }
      }
    }
  }
};

