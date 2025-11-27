<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AssignCampaign extends Model
{
    protected $table = 'campaign_influencer';
    protected $guarded = ['id'];
    protected $auditColumn = true;
}
