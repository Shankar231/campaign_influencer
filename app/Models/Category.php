<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $table = 'category_master';
    protected $guarded = ['id'];
    protected $auditColumn = true;

    public static function getDropdown($ids = null)
    {
        $query = self::where('is_active', 1)->select('id as value', 'category_name as label');
        if (!empty($ids)) {
            $query->whereIn('id', $ids);
        }
        return $query->get()->toArray();
    }

}
