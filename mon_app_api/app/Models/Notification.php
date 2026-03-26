<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $fillable = [
        'user_id',
        'conversation_id',
        'message_id',
        'message',
        'est_lu'
    ];
    protected $casts = [
        'est_lu' =>'boolean'
    ];
    public function user(){
        return $this->belongsTo(User::class);
    }

    public function conversation(){
        return $this->belongsTo(Conversation::class);
    }

    public function relatedMessage(){
        return $this->belongsTo(Message::class, 'message_id');
    }
}
