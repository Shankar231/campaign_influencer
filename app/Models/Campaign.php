<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Influencer;
use App\Models\Category;
use App\Models\Platform;

class Campaign extends Model
{
    protected $table = 'campaign';
    protected $guarded = ['id'];
    protected $auditColumn = true;

    public static function getCampaignDropdown($ids = null)
    {
        $query = self::where('is_active', 1)->select('id as value', 'name as label');
        if (!empty($ids)) {
            $query->whereIn('id', $ids);
        }
        return $query->get()->toArray();
    }

    public function influencers()
    {
        return $this->belongsTo(Influencer::class, 'influencers');
    }
}
