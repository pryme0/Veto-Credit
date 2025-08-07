'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/Layout';
import { CreditProfile, CreditAccount, AccountType, AccountStatus } from '@/types';
import apiService from '@/services/api';
import toast from 'react-hot-toast';
import {
  CreditCardIcon,
  BanknotesIcon,
  HomeIcon,
  TruckIcon,
  AcademicCapIcon,
  UserIcon,
} from '@heroicons/react/24/outline';

export default function ProfilePage() {
  const { user } = useAuth();
  const [creditProfile, setCreditProfile] = useState<CreditProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadCreditProfile();
    }
  }, [user]);

  const loadCreditProfile = async () => {
    try {
      const response = await apiService.getCreditProfile(user!.id);
      setCreditProfile(response.data);
    } catch (error) {
      toast.error('Failed to load credit profile');
    } finally {
      setLoading(false);
    }
  };

  const getAccountTypeIcon = (type: AccountType) => {
    switch (type) {
      case AccountType.CREDIT_CARD:
        return <CreditCardIcon className="h-5 w-5" />;
      case AccountType.MORTGAGE:
        return <HomeIcon className="h-5 w-5" />;
      case AccountType.AUTO_LOAN:
        return <TruckIcon className="h-5 w-5" />;
      case AccountType.STUDENT_LOAN:
        return <AcademicCapIcon className="h-5 w-5" />;
      default:
        return <BanknotesIcon className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: AccountStatus) => {
    switch (status) {
      case AccountStatus.OPEN:
        return 'text-green-600';
      case AccountStatus.CLOSED:
        return 'text-secondary-600';
      case AccountStatus.DELINQUENT:
        return 'text-red-600';
      case AccountStatus.IN_COLLECTION:
        return 'text-red-800';
      default:
        return 'text-secondary-600';
    }
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return 'text-green-600';
    if (score >= 650) return 'text-yellow-600';
    return 'text-red-600';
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
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Credit Profile</h1>
          <p className="text-secondary-600">
            View your credit information and account details.
          </p>
        </div>

        {creditProfile ? (
          <>
            {/* Credit Score Overview */}
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-secondary-900">Credit Score</h3>
                  <p className="text-sm text-secondary-600">
                    Last updated: {new Date(creditProfile.reportDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-4xl font-bold ${getCreditScoreColor(creditProfile.creditScore)}`}>
                    {creditProfile.creditScore}
                  </div>
                  <div className="text-sm text-secondary-600">
                    {creditProfile.creditScore >= 800 ? 'Excellent' :
                     creditProfile.creditScore >= 740 ? 'Very Good' :
                     creditProfile.creditScore >= 670 ? 'Good' :
                     creditProfile.creditScore >= 580 ? 'Fair' : 'Poor'}
                  </div>
                </div>
              </div>
            </div>

            {/* Credit Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card">
                <div className="flex items-center">
                  <CreditCardIcon className="h-8 w-8 text-primary-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-secondary-600">Total Accounts</p>
                    <p className="text-2xl font-bold text-secondary-900">
                      {creditProfile.totalAccounts}
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <BanknotesIcon className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-secondary-600">Open Accounts</p>
                    <p className="text-2xl font-bold text-secondary-900">
                      {creditProfile.openAccounts}
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <UserIcon className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-secondary-600">Credit Utilization</p>
                    <p className="text-2xl font-bold text-secondary-900">
                      {creditProfile.creditUtilization}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Credit Accounts */}
            <div className="card">
              <h3 className="text-lg font-medium text-secondary-900 mb-4">Credit Accounts</h3>
              <div className="space-y-4">
                {creditProfile.accounts.map((account) => (
                  <div key={account.id} className="border border-secondary-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="text-secondary-400">
                          {getAccountTypeIcon(account.accountType)}
                        </div>
                        <div>
                          <h4 className="font-medium text-secondary-900">{account.accountName}</h4>
                          <p className="text-sm text-secondary-600">{account.creditorName}</p>
                          {account.accountNumber && (
                            <p className="text-xs text-secondary-500">Account: {account.accountNumber}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${getStatusColor(account.status)}`}>
                          {account.status.replace('_', ' ')}
                        </div>
                        <div className="text-sm text-secondary-600">
                          ${account.balance.toLocaleString()}
                        </div>
                        {account.creditLimit > 0 && (
                          <div className="text-xs text-secondary-500">
                            Limit: ${account.creditLimit.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                    {account.notes && (
                      <div className="mt-2 text-sm text-secondary-600">
                        {account.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Credit Factors */}
            {creditProfile.creditFactors && creditProfile.creditFactors.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-medium text-secondary-900 mb-4">Credit Factors</h3>
                <div className="space-y-2">
                  {creditProfile.creditFactors.map((factor: any, index: number) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        factor.impact === 'positive' ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                      <span className="text-sm text-secondary-700">{factor.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="card text-center py-12">
            <p className="text-secondary-600">No credit profile found.</p>
          </div>
        )}
      </div>
    </Layout>
  );
} 