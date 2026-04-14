<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class InvitationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Accès refusé : administrateur requis'], 403);
        }

        $request->validate(
            [
                'nom' => 'required|string|max:255',
                'prenom' => 'required|string|max:255',
                'poste' => 'required|string|max:255',
                'service' => 'required|string|max:255',
                'email' => 'required|email|unique:invitations,email',
            ],
            [
                'nom.required' => 'Le nom est obligatoire.',
                'prenom.required' => 'Le prenom est obligatoire.',
                'poste.required' => 'Le poste est obligatoire.',
                'service.required' => 'Le service est obligatoire.',
                'email.required' => "L'email est obligatoire.",
                'email.email' => "Le format de l'email est invalide.",
                'email.unique' => 'Cet email est deja invite.',
            ]
        );

        try {
            $invitation = Invitation::create(
                [
                    'nom' => $request->nom,
                    'prenom' => $request->prenom,
                    'poste' => $request->poste,
                    'service' => $request->service,
                    'email' => $request->email,
                    'invite_par' => $user->id,
                    'cle' => Str::random(40),
                ]
            );

            $frontendBaseUrl = rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/');
            $inscriptionUrl = $frontendBaseUrl . '/inscription';

            return response()->json([
                'message' => 'Invitation enregistree avec succes.',
                'data' => $invitation,
                'inscription_url' => $inscriptionUrl,
            ]);
        } catch (\Exception $e) {
            Log::error('Invitation creation erreur: ' . $e->getMessage());
            return response()->json(['message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
