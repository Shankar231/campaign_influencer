import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import CampaignIcon from '@mui/icons-material/Campaign';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';

export default function Dashboard({campaign_count,influencer_count}) {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="grid grid-cols-3 gap-4 max-w-7xl mx-auto">
                <div className='bg-white p-5 shadow-2xl rounded-2xl'>
                    <div className='flex w-full justify-between'>
                        <div>
                            <h3 className="text-xl font-semibold leading-tight text-gray-800">Campaigns</h3>
                            <p className='text-xl font-bold'>{campaign_count || '0'}</p>
                        </div>
                        <CampaignIcon sx={{ fontSize: 50, color:'#2B7EFE' }}/>
                    </div>
                </div>
                <div className='bg-white p-5 shadow-2xl rounded-2xl'>
                    <div className='flex w-full justify-between'>
                        <div>
                            <h3 className="text-xl font-semibold leading-tight text-gray-800">Influencers</h3>
                            <p className='text-xl font-bold'>{influencer_count || '0'}</p>
                        </div>
                        <RecordVoiceOverIcon sx={{ fontSize: 50, color:'#2B7EFE' }}/>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
