<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Influencer;
use App\Models\Campaign;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public static function index(){
        $campaignCount = Campaign::where('is_active', 1)->count();
        $influencerCount = Influencer::where('is_active', 1)->count();

        // Pass counts to frontend
        return Inertia::render('Dashboard', [
            'campaign_count' => $campaignCount,
            'influencer_count' => $influencerCount,
        ]);
    }
}
