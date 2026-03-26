<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use App\Models\Conversation;
use App\Models\Invitation;
use App\Models\Message;
use App\Models\Notification;
use App\Models\Reaction;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable,HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'poste',
        'photo_profil',
        'statut',
        'service',
        'role',
        'vue_dernierement'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
    public function conversations(){
        return $this->belongsToMany(Conversation::class);
    }
    public function messages(){
        return $this->hasMany(Message::class);
    }
    public function reactions(){
        return $this->hasMany(Reaction::class);
    }
    public function notifications(){
        return $this->hasMany(Notification::class);
    }
    public function invitationsEnvoyees(){
        return $this->hasMany(Invitation::class);
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }
    public function messageLus(){
        return $this->belongsToMany(Message::class)->withPivot('lu_a')->withTimestamps();
    }
}
