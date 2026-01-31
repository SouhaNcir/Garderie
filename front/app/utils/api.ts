/**
 * Petit helper fetch pour parler au backend Django REST.
 * - Lit les tokens dans localStorage (accessToken / refreshToken)
 * - Ajoute Authorization automatiquement
 * - Rafraîchit l'access token en cas de 401 si refresh dispo
 */

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

interface RequestOptions {
  method?: string;
  body?: BodyInit | null;
  auth?: boolean;
  headers?: Record<string, string>;
}

function getTokens() {
  if (typeof window === "undefined") return { access: null, refresh: null };
  return {
    access: localStorage.getItem("accessToken"),
    refresh: localStorage.getItem("refreshToken"),
  };
}

export function setAuthTokens(access: string, refresh?: string) {
  localStorage.setItem("accessToken", access);
  if (refresh) localStorage.setItem("refreshToken", refresh);
}

export function clearAuthTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

async function refreshAccessToken(): Promise<string | null> {
  const { refresh } = getTokens();
  if (!refresh) return null;
  const res = await fetch(`${API_BASE}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (data.access) {
    setAuthTokens(data.access, data.refresh);
    return data.access as string;
  }
  return null;
}

async function request<T = any>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body = null, auth = true, headers = {} } = opts;
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const token = getTokens().access;

  const mergedHeaders: Record<string, string> = { ...headers };
  if (auth && token) mergedHeaders["Authorization"] = `Bearer ${token}`;

  // Ne forcez pas le Content-Type pour FormData, fetch le gère.
  const res = await fetch(url, { method, body, headers: mergedHeaders });

  if (res.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      mergedHeaders["Authorization"] = `Bearer ${newToken}`;
      const retry = await fetch(url, { method, body, headers: mergedHeaders });
      if (!retry.ok) throw new Error(`API ${retry.status}`);
      return retry.status === 204 ? ({} as T) : ((await retry.json()) as T);
    }
  }

  if (!res.ok) {
    let errorMessage = `API ${res.status}`;
    try {
      const contentType = res.headers.get("content-type");
      const text = await res.text();
      
      // Only try to parse as JSON if content-type indicates JSON
      if (contentType && contentType.includes("application/json")) {
        try {
          const json = JSON.parse(text);
          errorMessage = json.detail || json.message || text || errorMessage;
        } catch {
          errorMessage = text || errorMessage;
        }
      } else {
        // If HTML or other content, just use status message
        errorMessage = `${errorMessage}: ${text.substring(0, 100)}`;
      }
    } catch {
      // If text reading fails, keep default error
    }
    throw new Error(errorMessage);
  }

  if (res.status === 204) return {} as T;
  
  // Check if response is JSON before parsing
  const contentType = res.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return (await res.json()) as T;
  } else {
    // If not JSON, return empty object or throw error
    console.error("Expected JSON response but got:", contentType);
    throw new Error("Invalid response format from API");
  }
}

export const api = {
  get: <T = any>(path: string, opts?: Omit<RequestOptions, "method">) =>
    request<T>(path, { ...opts, method: "GET" }),
  post: <T = any>(path: string, body?: BodyInit | null, opts?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...opts, method: "POST", body }),
  put: <T = any>(path: string, body?: BodyInit | null, opts?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...opts, method: "PUT", body }),
  patch: <T = any>(path: string, body?: BodyInit | null, opts?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...opts, method: "PATCH", body }),
  delete: <T = any>(path: string, opts?: Omit<RequestOptions, "method">) =>
    request<T>(path, { ...opts, method: "DELETE" }),
};

export type ApiChild = {
  id: number;
  first_name: string;
  last_name: string;
  gender: "M" | "F";
  birth_date: string;
  parent?: number | null;
  parent_name?: string;
  group?: string;
  photo?: string | null;
};

export type CreateChildPayload = FormData; // on envoie en multipart

export function buildChildFormData(data: {
  first_name: string;
  last_name: string;
  birth_date: string;
  gender: "M" | "F";
  parent: string;
  group?: string;
  chronic_conditions?: string;
  medical_notes?: string;
  has_allergies?: boolean;
  allergies?: any[];
  emergency_contacts?: any[];
  photo?: File;
  birth_certificate?: File;
  vaccination_record?: File;
  health_insurance_document?: File;
}): FormData {
  const fd = new FormData();
  fd.append("first_name", data.first_name);
  fd.append("last_name", data.last_name);
  fd.append("birth_date", data.birth_date);
  fd.append("gender", data.gender);
  fd.append("parent", data.parent);
  if (data.group) fd.append("group", data.group);
  if (data.chronic_conditions) fd.append("chronic_conditions", data.chronic_conditions);
  if (data.medical_notes) fd.append("medical_notes", data.medical_notes);
  fd.append("has_allergies", data.has_allergies ? "true" : "false");
  fd.append("allergies", JSON.stringify(data.allergies || []));
  fd.append("emergency_contacts", JSON.stringify(data.emergency_contacts || []));
  if (data.photo) fd.append("photo", data.photo);
  if (data.birth_certificate) fd.append("birth_certificate", data.birth_certificate);
  if (data.vaccination_record) fd.append("vaccination_record", data.vaccination_record);
  if (data.health_insurance_document) fd.append("health_insurance_document", data.health_insurance_document);
  return fd;
}

// Event API functions
export type ApiEvent = {
  id: number;
  title: string;
  description: string;
  event_date: string;
  event_time: string;
  location?: string;
  category: string;
  frequency: string;
  status: string;
  participation_type: string;
  price_per_child?: number;
  max_participants?: number;
  target_audience: ("Parents" | "Staff")[];
  send_email_notification: boolean;
  send_sms_notification: boolean;
  additional_notes?: string;
  poster?: string;
  poster_url?: string;
  reminder?: any;
  created_at: string;
  updated_at: string;
};

export function buildEventFormData(data: {
  title: string;
  description: string;
  event_date: string;
  event_time: string;
  location?: string;
  category: string;
  frequency: string;
  status?: string;
  participation_type: string;
  price_per_child?: number;
  max_participants?: number;
  target_audience: ("Parents" | "Staff")[];
  send_email_notification: boolean;
  send_sms_notification: boolean;
  additional_notes?: string;
  poster?: File;
}): FormData {
  const fd = new FormData();
  fd.append("title", data.title);
  fd.append("description", data.description);
  fd.append("event_date", data.event_date);
  fd.append("event_time", data.event_time);
  if (data.location) fd.append("location", data.location);
  fd.append("category", data.category);
  fd.append("frequency", data.frequency);
  if (data.status) fd.append("status", data.status);
  fd.append("participation_type", data.participation_type);
  if (data.price_per_child !== undefined) fd.append("price_per_child", data.price_per_child.toString());
  if (data.max_participants !== undefined) fd.append("max_participants", data.max_participants.toString());
  fd.append("target_audience", JSON.stringify(data.target_audience));
  fd.append("send_email_notification", data.send_email_notification ? "true" : "false");
  fd.append("send_sms_notification", data.send_sms_notification ? "true" : "false");
  if (data.additional_notes) fd.append("additional_notes", data.additional_notes);
  if (data.poster) fd.append("poster", data.poster);
  return fd;
}

export const eventApi = {
  getAll: () => api.get<ApiEvent[]>("/events/"),
  getById: (id: number) => api.get<ApiEvent>(`/events/${id}/`),
  create: (data: FormData) => api.post<ApiEvent>("/events/", data),
  update: (id: number, data: FormData) => api.put<ApiEvent>(`/events/${id}/`, data),
  delete: (id: number) => api.delete(`/events/${id}/`),
};

// Financial API functions
export type ApiExpense = {
  id: number;
  name: string;
  amount: number;
  date: string;
  category: string;
  category_display: string;
  other_category?: string;
  invoice?: string;
  invoice_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  created_by_name?: string;
};

export type ApiIncome = {
  id: number;
  source: string;
  amount: number;
  date: string;
  category: string;
  category_display: string;
  other_category?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  created_by_name?: string;
};

export function buildExpenseFormData(data: {
  name: string;
  amount: number;
  date: string;
  category: string;
  other_category?: string;
  invoice?: File;
  notes?: string;
}): FormData {
  const fd = new FormData();
  fd.append("name", data.name);
  fd.append("amount", data.amount.toString());
  fd.append("date", data.date);
  fd.append("category", data.category);
  if (data.other_category) fd.append("other_category", data.other_category);
  if (data.notes) fd.append("notes", data.notes);
  if (data.invoice) fd.append("invoice", data.invoice);
  return fd;
}

export function buildIncomeFormData(data: {
  source: string;
  amount: number;
  date: string;
  category: string;
  other_category?: string;
  notes?: string;
}): FormData {
  const fd = new FormData();
  fd.append("source", data.source);
  fd.append("amount", data.amount.toString());
  fd.append("date", data.date);
  fd.append("category", data.category);
  if (data.other_category) fd.append("other_category", data.other_category);
  if (data.notes) fd.append("notes", data.notes);
  return fd;
}

export const financialApi = {
  // Expenses
  getAllExpenses: () => api.get<ApiExpense[]>("/financial/expenses/"),
  getExpenseById: (id: number) => api.get<ApiExpense>(`/financial/expenses/${id}/`),
  createExpense: (data: FormData | {
    name: string;
    amount: number;
    date: string;
    category: string;
    other_category?: string;
    invoice?: File;
    notes?: string;
  }) => {
    const formData = data instanceof FormData ? data : buildExpenseFormData(data);
    return api.post<ApiExpense>("/financial/expenses/", formData);
  },
  updateExpense: (id: number, data: FormData | {
    name: string;
    amount: number;
    date: string;
    category: string;
    other_category?: string;
    invoice?: File;
    notes?: string;
  }) => {
    const formData = data instanceof FormData ? data : buildExpenseFormData(data);
    return api.put<ApiExpense>(`/financial/expenses/${id}/`, formData);
  },
  deleteExpense: (id: number) => api.delete(`/financial/expenses/${id}/`),
  
  // Income
  getAllIncome: () => api.get<ApiIncome[]>("/financial/income/"),
  getIncomeById: (id: number) => api.get<ApiIncome>(`/financial/income/${id}/`),
  createIncome: (data: FormData | {
    source: string;
    amount: number;
    date: string;
    category: string;
    other_category?: string;
    notes?: string;
  }) => {
    const formData = data instanceof FormData ? data : buildIncomeFormData(data);
    return api.post<ApiIncome>("/financial/income/", formData);
  },
  updateIncome: (id: number, data: FormData | {
    source: string;
    amount: number;
    date: string;
    category: string;
    other_category?: string;
    notes?: string;
  }) => {
    const formData = data instanceof FormData ? data : buildIncomeFormData(data);
    return api.put<ApiIncome>(`/financial/income/${id}/`, formData);
  },
  deleteIncome: (id: number) => api.delete(`/financial/income/${id}/`),
  
  // Summary
  getSummary: (params?: { start_date?: string; end_date?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.start_date) queryParams.append("start_date", params.start_date);
    if (params?.end_date) queryParams.append("end_date", params.end_date);
    const query = queryParams.toString();
    return api.get<any>(`/financial/summary/${query ? `?${query}` : ""}`);
  },
};


