<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Platform extends Model
{
    protected $table = 'platform_master';
    protected $guarded = ['id'];
    protected $auditColumn = true;

    public static function getPlatformDropdown($ids = null)
    {
        $query = self::where('is_active', 1)->select('id as value', 'platform_name as label');
        if (!empty($ids)) {
            $query->whereIn('id', $ids);
        }
        return $query->get()->toArray();
    }
}
