"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { CreditProfile, Dispute, DisputeStatus } from "@/types";
import apiService from "@/services/api";
import toast from "react-hot-toast";
import {
  CreditCardIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

export default function DashboardPage() {
  const { user } = useAuth();
  const [creditProfile, setCreditProfile] = useState<CreditProfile | null>(
    null
  );
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      const [profileResponse, disputesResponse] = await Promise.all([
        apiService.getCreditProfile(user!.id),
        apiService.getDisputeHistory(),
      ]);

      setCreditProfile(profileResponse.data);
      setDisputes(disputesResponse.data);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const getDisputeCountByStatus = (status: DisputeStatus) => {
    return disputes.filter((dispute) => dispute.status === status).length;
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return "text-green-600";
    if (score >= 650) return "text-yellow-600";
    return "text-red-600";
  };

  const getCreditScoreCategory = (score: number) => {
    if (score >= 800) return "Excellent";
    if (score >= 740) return "Very Good";
    if (score >= 670) return "Good";
    if (score >= 580) return "Fair";
    return "Poor";
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-secondary-600">
            Here's an overview of your credit profile and disputes.
          </p>
        </div>

        {/* Credit Score Card */}
        {creditProfile && (
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-secondary-900">
                  Credit Score
                </h3>
                <p className="text-sm text-secondary-600">
                  Last updated:{" "}
                  {new Date(creditProfile.reportDate).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <div
                  className={`text-3xl font-bold ${getCreditScoreColor(creditProfile.creditScore)}`}
                >
                  {creditProfile.creditScore}
                </div>
                <div className="text-sm text-secondary-600">
                  {getCreditScoreCategory(creditProfile.creditScore)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CreditCardIcon className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">
                  Total Accounts
                </p>
                <p className="text-2xl font-bold text-secondary-900">
                  {creditProfile?.totalAccounts || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DocumentTextIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">
                  Total Disputes
                </p>
                <p className="text-2xl font-bold text-secondary-900">
                  {disputes.length}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">
                  Pending
                </p>
                <p className="text-2xl font-bold text-secondary-900">
                  {getDisputeCountByStatus(DisputeStatus.PENDING)}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">
                  Resolved
                </p>
                <p className="text-2xl font-bold text-secondary-900">
                  {getDisputeCountByStatus(DisputeStatus.RESOLVED)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Disputes */}
        <div className="card">
          <h3 className="text-lg font-medium text-secondary-900 mb-4">
            Recent Disputes
          </h3>
          {disputes.length === 0 ? (
            <p className="text-secondary-600">No disputes found.</p>
          ) : (
            <div className="space-y-4">
              {disputes.slice(0, 5).map((dispute) => (
                <div
                  key={dispute.id}
                  className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg"
                >
                  <div>
                    <h4 className="font-medium text-secondary-900">
                      {dispute.accountName}
                    </h4>
                    <p className="text-sm text-secondary-600">
                      {dispute.creditorName}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`status-badge status-${dispute.status}`}>
                      {dispute.status.replace("_", " ")}
                    </span>
                    <span className="text-sm text-secondary-500">
                      {new Date(dispute.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Credit Utilization */}
        {creditProfile && (
          <div className="card">
            <h3 className="text-lg font-medium text-secondary-900 mb-4">
              Credit Utilization
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm text-secondary-600 mb-1">
                  <span>Current Utilization</span>
                  <span>{creditProfile?.creditUtilization}%</span>
                </div>
                <div className="w-full bg-secondary-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      creditProfile?.creditUtilization > 30
                        ? "bg-red-500"
                        : "bg-green-500"
                    }`}
                    style={{
                      width: `${Math.min(creditProfile?.creditUtilization, 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-secondary-600">Total Balance:</span>
                  <span className="ml-2 font-medium">
                    ${creditProfile.totalBalance.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-secondary-600">Credit Limit:</span>
                  <span className="ml-2 font-medium">
                    ${creditProfile.totalCreditLimit.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
