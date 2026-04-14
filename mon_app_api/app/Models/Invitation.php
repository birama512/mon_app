<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invitation extends Model
{
    protected $fillable = [
        'nom',
        'prenom',
        'poste',
        'service',
        'email',
        'invite_par',
        'cle',
        'accepte_a'
    ];
    protected $casts = [
        'accepte_a' =>'datetime'
    ];
    public function user(){
        return $this->belongsTo(User::class,'invite_par');
    }
}
