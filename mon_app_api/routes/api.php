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
        Route::get('users/contacts', [UserController::class, 'recupererContacts']);
        Route::apiResource('users',UserController::class);
        Route::apiResource('conversations',ConversationController::class);
        Route::post('conversations/{id}/lire', [ConversationController::class, 'marquerCommeLu']);
        Route::post('conversations/{id}/membres/ajouter', [ConversationController::class, 'ajouterMembre']);
        Route::post('conversations/{id}/membres/retirer', [ConversationController::class, 'retirerMembre']);
        Route::post('conversations/{id}/quitter', [ConversationController::class, 'quitterGroupe']);
        Route::delete('conversations/{id}/supprimer-groupe', [ConversationController::class, 'supprimerGroupe']);
        Route::apiResource('messages',MessageController::class);
        Route::apiResource('invitations',InvitationController::class);
        Route::apiResource('notifications', NotificationController::class)->only(['index', 'update', 'destroy']);
        Route::get('notifications/compter-non-lues', [NotificationController::class, 'compterNonLues']);
        Route::post('notifications/tout-lire', [NotificationController::class, 'marquerToutCommeLu']);
    }
);


