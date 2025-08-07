"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Dispute, DisputeStatus, DisputeType, DisputeReason } from "@/types";
import apiService from "@/services/api";
import toast from "react-hot-toast";
import Link from "next/link";
import {
  PlusIcon,
  EyeIcon,
  PencilIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

export default function DisputesPage() {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDisputes();
  }, []);

  const loadDisputes = async () => {
    try {
      const response = await apiService.getDisputeHistory();
      setDisputes(response.data);
    } catch (error) {
      toast.error("Failed to load disputes");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: DisputeStatus) => {
    switch (status) {
      case DisputeStatus.PENDING:
        return "status-pending";
      case DisputeStatus.SUBMITTED:
        return "status-submitted";
      case DisputeStatus.UNDER_REVIEW:
        return "status-under-review";
      case DisputeStatus.RESOLVED:
        return "status-resolved";
      case DisputeStatus.REJECTED:
        return "status-rejected";
      default:
        return "status-pending";
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString();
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
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">Disputes</h1>
            <p className="text-secondary-600">
              Manage your credit disputes and track their progress.
            </p>
          </div>
          <Link
            href="/disputes/new"
            className="btn-primary flex items-center space-x-2"
          >
            <PlusIcon className="h-5 w-5" />
            <span>New Dispute</span>
          </Link>
        </div>

        {/* Disputes List */}
        <div className="card">
          {disputes.length === 0 ? (
            <div className="text-center py-12">
              <DocumentTextIcon className="mx-auto h-12 w-12 text-secondary-400" />
              <h3 className="mt-2 text-sm font-medium text-secondary-900">
                No disputes
              </h3>
              <p className="mt-1 text-sm text-secondary-500">
                Get started by creating a new dispute.
              </p>
              <div className="mt-6">
                <Link href="/disputes/new" className="btn-primary">
                  Create Dispute
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-secondary-200">
                <thead className="bg-secondary-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                      Account
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-secondary-200">
                  {disputes.map((dispute) => (
                    <tr key={dispute.id} className="hover:bg-secondary-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-secondary-900">
                            {dispute.accountName}
                          </div>
                          <div className="text-sm text-secondary-500">
                            {dispute.creditorName}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-secondary-900">
                          {dispute.disputeType.replace("_", " ")}
                        </div>
                        <div className="text-sm text-secondary-500">
                          {dispute.disputeReason.replace("_", " ")}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`status-badge ${getStatusColor(dispute.status)}`}
                        >
                          {dispute.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {formatDate(dispute.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {dispute.status === DisputeStatus.PENDING && (
                            <Link
                              href={`/disputes/${dispute.id}/edit`}
                              className="text-secondary-600 hover:text-secondary-900"
                            >
                              <PencilIcon className="h-5 w-5" />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
