<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Category;
use App\Models\Platform;

class Influencer extends Model
{
    protected $table = 'influencer';
    protected $guarded = ['id'];
    protected $auditColumn = true;

    public static function getInfluencerDropdown($ids = null)
    {
        $query = self::where('is_active', 1)->select('id as value', 'name as label');
        if (!empty($ids)) {
            $query->whereIn('id', $ids);
        }
        return $query->get()->toArray();
    }

    public function category()
    {
        return $this->belongsTo(Category::class, 'category');
    }

    public function platform()
    {
        return $this->belongsTo(Platform::class, 'platform');
    }

    public function categoryData()
    {
        return $this->belongsTo(Category::class,'category','id');
    }

    public function platformData()
    {
        return $this->belongsTo(Platform::class,'platform','id');
    }
}
