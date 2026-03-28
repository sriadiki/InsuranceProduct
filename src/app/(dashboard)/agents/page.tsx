import { getPendingAgents } from '@/server/actions/onboardAgent';
import { isAdmin } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function AgentsPage() {
  const admin = await isAdmin();
  
  if (!admin) {
    redirect('/dashboard');
  }

  const result = await getPendingAgents();
  const pendingAgents = result.success ? result.data : [];

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Agent Management</h1>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold">Pending Onboarding Applications</h2>
          <p className="text-sm text-gray-600 mt-1">
            Review and approve agent onboarding submissions
          </p>
        </div>

        <div className="divide-y">
          {pendingAgents && pendingAgents.length > 0 ? (
            pendingAgents.map((agent) => (
              <Link
                key={agent.id}
                href={`/dashboard/agents/${agent.id}`}
                className="block p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg">{agent.fullName}</h3>
                    <p className="text-sm text-gray-600">{agent.email}</p>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>License: {agent.licenseNumber}</span>
                      <span>State: {agent.licenseState}</span>
                      <span>NPN: {agent.npn}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                      Pending Review
                    </span>
                    <p className="text-xs text-gray-500 mt-2">
                      Submitted {new Date(agent.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="p-12 text-center text-gray-500">
              <p>No pending applications</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
