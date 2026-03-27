<?php

namespace App\Http\Controllers;

use App\Mail\InvitationCompteMail;
use App\Models\Invitation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

use function Symfony\Component\Clock\now;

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
            $inscriptionUrl = $frontendBaseUrl
                . '/inscription?email=' . urlencode($invitation->email)
                . '&cle=' . urlencode($invitation->cle);

            try {
                Mail::to($invitation->email)->send(new InvitationCompteMail($invitation, $inscriptionUrl));
            } catch (\Exception $mailError) {
                Log::error('Mail sending error: ' . $mailError->getMessage());
                return response()->json(['message' => 'Erreur lors de l\'envoi du mail: ' . $mailError->getMessage()], 500);
            }

            return response()->json(['message' => 'Invitation envoyée avec succès', 'data' => $invitation]);
        } catch (\Exception $e) {
            Log::error('Invitation creation error: ' . $e->getMessage());
            return response()->json(['message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }
    public function accepte($cle){
        $invitation=Invitation::where('cle',$cle)->firstOrFail();
        $invitation->update(
            [
                'accepte_a'=>now(),
            ]
        );
        return response()->json(['message'=>'Invitation acceptee']);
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
