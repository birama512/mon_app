<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Conversation extends Model
{
    protected $fillable = [
        'type',
        'cree_par',
        'nom',
        'photo',
    ];

    public function users(){
        return $this->belongsToMany(User::class);
    }
    public function messages(){
        return $this->hasMany(Message::class);
    }
    public function createur(){
        return $this->belongsTo(User::class,'cree_par');
    }
}
