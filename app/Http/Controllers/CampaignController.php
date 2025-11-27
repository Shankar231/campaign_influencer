<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Campaign;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB; 
use Illuminate\Support\Facades\Auth;


class CampaignController extends Controller
{
    public static function index(Request $request)
    {
        $table_id = $request->id ?? null;
        $type = $request->type ?? null;
        $Returns = [];
        
        if($type == 1){
            $Returns = self::add($request, $table_id);   
        }
        if($type == 2){
            $Returns = self::delete($table_id);  
        }
        
        $campaigns = Campaign::where(['is_active'=>1])->get();
        $campaigns = json_decode(json_encode($campaigns, true));
        $Return = ['campaigns' => $campaigns];

        if($type){
            $Return['msg'] = $Returns['msg'];
            $Return['status'] = $Returns['status'];
        }
        
        return Inertia::render('CampaignList', $Return);
    }
    
    public static function add(Request $request, $table_id)
    {

        $validator = Validator::make($request->all(), self::rules());
        
        if ($validator->fails()) {
            return ['status' => 422, 'msg' => 'Please check all require fields', 'errors' => getErrorMessage($validator->errors()->toArray())];
        }

        $validated = $validator->validated();
        $validated['updated_by'] = Auth::user()->id ?? 0;
        if (!$table_id) {
            $validated['created_by'] = Auth::user()->id ?? 0;
        }
        
        DB::beginTransaction();
        try {
            if($table_id){
                Campaign::where('id', $table_id)->update($validated);
                $Return = ['status' => 200,'msg' => 'Campaign Updated Successfully'];
            } else {
                Campaign::create($validated);
                $Return = ['status' => 200,'msg' => 'Campaign Added Successfully'];
            }
            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();
            $Return = ['status' => 500, 'msg' => $e->getMessage()];
        }
        return $Return;
    }
    
    public static function delete($id)
    {
        if (!$id) {
            return ['status' => 400, 'msg' => 'Invalid Campaign ID'];
        }

        $record = Campaign::where('id', $id)->first();

        if (!$record) {
            return ['status' => 404, 'msg' => 'Campaign not found'];
        }

        DB::beginTransaction();
        try {
            $record->update([
                'is_active' => 0,
                'is_deleted' => 1,
            ]);

            DB::commit();
            return ['status' => 200, 'msg' => 'Campaign deleted successfully'];
        } catch (\Exception $e) {
            DB::rollBack();
            return ['status' => 500, 'msg' => 'Error deleting campaign: ' . $e->getMessage()];
        }
    }

    
    public static function rules()
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'budget' => ['required', 'numeric', 'min:0'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
        ];
    }

}
