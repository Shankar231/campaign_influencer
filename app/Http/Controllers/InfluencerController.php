<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Influencer;
use App\Models\Category;
use App\Models\Platform;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB; 
use Illuminate\Support\Facades\Auth;

class InfluencerController extends Controller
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
        
        $influencer = Influencer::where(['is_deleted' => 0])->with(['category:id,category_name', 'platform:id,platform_name'])->get();
        $influencer = json_decode(json_encode($influencer, true));
        $category_dropdown = Category::getDropdown();
        $platform_dropdown = Platform::getPlatformDropdown();
        $Return = [
            'influencer' => $influencer,
            'category_dropdown' => $category_dropdown,
            'platform_dropdown' => $platform_dropdown
        ];

        if($type){
            $Return['msg'] = $Returns['msg'];
            $Return['status'] = $Returns['status'];
        }
        
        return Inertia::render('InfluencerList', $Return);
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
                Influencer::where('id', $table_id)->update($validated);
                $Return = ['status' => 200,'msg' => 'Influencer Updated Successfully'];
            } else {
                Influencer::create($validated);
                $Return = ['status' => 200,'msg' => 'Influencer Added Successfully'];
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
            return ['status' => 400, 'msg' => 'Invalid Influencer ID'];
        }

        $record = Influencer::where('id', $id)->first();

        if (!$record) {
            return ['status' => 404, 'msg' => 'Influencer not found'];
        }

        DB::beginTransaction();
        try {
            $record->update([
                'is_active' => 0,
                'is_deleted' => 1,
            ]);

            DB::commit();
            return ['status' => 200, 'msg' => 'Influencer deleted successfully'];
        } catch (\Exception $e) {
            DB::rollBack();
            return ['status' => 500, 'msg' => 'Error deleting Influencer: ' . $e->getMessage()];
        }
    }

    
    public static function rules()
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'int', 'min:0'],
            'followers' => ['required', 'int','min:0'],
            'platform' => ['required', 'string', 'max:255'],
        ];
    }
}