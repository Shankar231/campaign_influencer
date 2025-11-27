<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Influencer;
use App\Models\Campaign;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB; 
use Illuminate\Support\Facades\Auth;

class AssignCampaignController extends Controller
{
    public static function index(Request $request)
    {
        $table_id = $request->id ?? null;
        $type = $request->type ?? null;
        $Returns = [];
        
        if($type == 1){
            $Returns = self::add($request, $table_id);   
        }

        $campaign = Campaign::where(['is_active'=>1])->get();
        foreach ($campaign as $item) {
            if (!empty($item->influencers)) {
                $ids = explode(',', $item->influencers);
                $influencers = Influencer::whereIn('id', $ids)->with(['categoryData:id,category_name', 'platformData:id,platform_name'])->get(['id','name', 'followers','category','platform']);
                $influencers = $influencers->map(function ($inf) {
                    return [
                        'id' => $inf->id,
                        'name' => $inf->name,
                        'followers' => $inf->followers,
                        'category_name' => $inf->categoryData->category_name ?? null,
                        'platform_name' => $inf->platformData->platform_name ?? null,
                    ];
                });
                $item->influencer_ids = array_map('intval', $ids);
                $item->influencer_names = $influencers->toArray();
                $item->total_followers = $influencers->sum('followers');
                $item->total_influencers = $influencers->count();
            } else {
                $item->influencer_ids = [];
                $item->influencer_names = [];
                $item->total_followers = 0;
                $item->total_influencers = 0;
            }
        }
        $campaign = json_decode(json_encode($campaign, true));
        $campaign_dropdown = Campaign::getCampaignDropdown();
        $influencer_dropdown = Influencer::getInfluencerDropdown();
        $Return = [
            'campaign'=>$campaign,
            'campaign_dropdown' => $campaign_dropdown,
            'influencer_dropdown' => $influencer_dropdown
        ];

        if($type){
            $Return['msg'] = $Returns['msg'];
            $Return['status'] = $Returns['status'];
        }
        
        return Inertia::render('AssignInfluencer',$Return);
    }

    public static function add(Request $request, $table_id)
    {
        $validator = Validator::make($request->all(), self::rules());
        // dd($validator->errors());
        if ($validator->fails()) {
            return ['status' => 422, 'msg' => 'Please check all require fields', 'errors' => getErrorMessage($validator->errors()->toArray())];
        }

        $validated = $validator->validated();
        $validated['updated_by'] = Auth::user()->id ?? 0;
        DB::beginTransaction();
        try {
            if($table_id){
                Campaign::where('id', $table_id)->update($validated);
                $Return = ['status' => 200,'msg' => 'Influencer Assigned Successfully'];
            } 
            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();
            $Return = ['status' => 500, 'msg' => $e->getMessage()];
        }
        return $Return;
    }
    
    public static function rules()
    {
        return [
            'influencers' => ['string'],
        ];
    }
}
