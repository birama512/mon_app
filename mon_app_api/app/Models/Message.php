<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $fillable = [
        'conversation_id',
        'expediteur_id',
        'message',
        'fichier',

    ];
    public function conversation(){
        return $this->belongsTo(Conversation::class);
    }
    public function expediteur(){
        return $this->belongsTo(User::class,'expediteur_id');
    }
    public function reactions(){
        return $this->hasMany(Reaction::class);
    }
    public function lecteurs(){
        return $this->belongsToMany(User::class)->withPivot('lu_a')->withTimestamps();
    }
}
