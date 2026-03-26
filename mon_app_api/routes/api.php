<?php

use App\Http\Controllers\ConversationController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\NotificationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Sanctum;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
Route::post('/login',[AuthController::class,'login']);
Route::post('/register',[AuthController::class,'register']);

Route::middleware('auth:sanctum')->group(
    function(){
        Route::get('users/contacts', [UserController::class, 'contacts']);
        Route::apiResource('users',UserController::class);
        Route::apiResource('conversations',ConversationController::class);
        Route::post('conversations/{id}/read', [ConversationController::class, 'markAsRead']);
        Route::post('conversations/{id}/members/add', [ConversationController::class, 'addMember']);
        Route::post('conversations/{id}/members/remove', [ConversationController::class, 'removeMember']);
        Route::post('conversations/{id}/leave', [ConversationController::class, 'leaveGroup']);
        Route::delete('conversations/{id}/delete-group', [ConversationController::class, 'deleteGroup']);
        Route::apiResource('messages',MessageController::class);
        Route::apiResource('invitations',InvitationController::class);
        Route::apiResource('notifications', NotificationController::class)->only(['index', 'update', 'destroy']);
        Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    }
);


