<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request){
        $request->validate(
            [
                'email' => 'required|email',
                'password' => 'required|string|min:6|confirmed',
            ]
        );

        $invitation = Invitation::where('email', $request->email)
            ->whereNull('accepte_a')
            ->first();

        if (!$invitation) {
            return response()->json([
                'message' => "Inscription refusee : cet email n'a pas ete invite.",
            ], 403);
        }

        $existingUser = User::where('email', $request->email)->first();
        if ($existingUser) {
            return response()->json([
                'message' => 'Un compte existe deja pour cet email.',
            ], 422);
        }

        $nomComplet = trim(($invitation->prenom ?? '') . ' ' . ($invitation->nom ?? ''));
        if ($nomComplet === '') {
            $nomComplet = strtok($request->email, '@') ?: 'Utilisateur';
        }

        $user = User::create([
            'name' => $nomComplet,
            'email' => $request->email,
            'password' => $request->password,
            'poste' => $invitation->poste,
            'service' => $invitation->service,
            'role' => 'user',
            'statut' => false,
        ]);

        $invitation->update([
            'accepte_a' => now(),
        ]);

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'message' => 'Compte cree avec succes.',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request){
        $request->validate(
            [
                'email'=>'required|email',
                'password'=>'required',
            ]
        );
        $user=User::where('email',$request->email)->first();
        if (!$user || !Hash::check($request->password,$user->password)) {
            return response()->json(['message'=>'Email ou mot de passe incorrect'],401);
        }
        $token=$user->createToken('api-token')->plainTextToken;
        return response()->json([
            'user'=>$user,
            'token'=>$token,
        ]);
    }
}
