import { AxiosInstance } from "axios";
import { api } from "../hooks/useAuth";
class ApiService {
  constructor(private readonly api: AxiosInstance) {}

  // Credit endpoints
  async getCreditProfile(userId: string) {
    return this.api.get(`/credit-profile/${userId}`);
  }

  async getCreditAccounts(userId: string) {
    return this.api.get(`/credit-profile/${userId}/accounts`);
  }

  async refreshCreditData(userId: string) {
    return this.api.post(`/credit-profile/${userId}/refresh`);
  }

  async getCreditScore(userId: string) {
    return this.api.get(`/credit-profile/${userId}/score`);
  }

  async getCreditUtilization(userId: string) {
    return this.api.get(`/credit-profile/${userId}/utilization`);
  }

  async getPaymentHistory(userId: string) {
    return this.api.get(`/credit-profile/${userId}/payment-history`);
  }

  // Dispute endpoints
  async createDispute(disputeData: any) {
    return this.api.post("/disputes/create", disputeData);
  }

  async getDisputeHistory() {
    return this.api.get("/disputes/history");
  }

  async getDispute(id: string) {
    return this.api.get(`/disputes/${id}`);
  }

  async updateDisputeStatus(id: string, statusData: any) {
    return this.api.put(`/disputes/${id}/status`, statusData);
  }

  async submitDispute(id: string) {
    return this.api.post(`/disputes/${id}/submit`);
  }

  async getDisputesByStatus(status: string) {
    return this.api.get(`/disputes/status/${status}`);
  }

  async generateDisputeLetter(id: string) {
    return this.api.post(`/disputes/${id}/generate-letter`);
  }

  async exportDisputeLetter(id: string) {
    return this.api.post(`/disputes/${id}/export-pdf`);
  }

  async getDisputeStats() {
    return this.api.get("/disputes/stats/overview");
  }

  // AI endpoints
  async generateLetter(prompt: string, disputeData: any) {
    return this.api.post("/ai/generate-letter", { prompt, disputeData });
  }

  async exportPdf(content: string, disputeData: any) {
    return this.api.post("/ai/export-pdf", { content, disputeData });
  }
}

export const apiService = new ApiService(api);
export default apiService;
