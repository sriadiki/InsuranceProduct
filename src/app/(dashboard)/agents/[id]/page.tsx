import { getAgentProfile } from '@/server/actions/onboardAgent';
import { isAdmin } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { OnboardingReview } from '@/components/dashboard/OnboardingReview';

export default async function AgentDetailPage({ params }: { params: { id: string } }) {
  const admin = await isAdmin();
  
  if (!admin) {
    redirect('/dashboard');
  }

  const result = await getAgentProfile(params.id);

  if (!result.success || !result.data) {
    return (
      <div className="container mx-auto py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-red-600">Agent not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <OnboardingReview agent={result.data} />
    </div>
  );
}
