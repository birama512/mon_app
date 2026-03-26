<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\Notification;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index($conversation_id)
    {
        return response()->json(Message::where('conversation_id',$conversation_id)->with('user')->get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate(
            [
                'conversation_id'=>'required|exists:conversations,id',
                'message'=>'nullable|string',
                'fichier'=>'nullable|file|max:10240'
            ]
        );

        if (!$request->filled('message') && !$request->hasFile('fichier')) {
            return response()->json(['message' => 'Le message ou le fichier est requis'], 422);
        }

        $filePath = null;
        if ($request->hasFile('fichier')) {
            $filePath = $request->file('fichier')->store('messages', 'public');
        }

        $message=Message::create(
            [
                'conversation_id'=>$request->conversation_id,
                'expediteur_id'=>Auth::id(),
                'message'=>$request->message,
                'fichier' =>$filePath,
            ]
        );

        $conversation = $message->conversation()->with('users')->first();
        if ($conversation) {
            $senderName = Auth::user()?->name ?? 'Utilisateur';
            $isGroup = $conversation->type === 'groupe';
            $conversationLabel = $isGroup
                ? ($conversation->nom ?: ('Groupe #' . $conversation->id))
                : 'votre conversation privée';

            foreach ($conversation->users as $member) {
                if ((int) $member->id === (int) Auth::id()) {
                    continue;
                }

                Notification::create([
                    'user_id' => $member->id,
                    'conversation_id' => $conversation->id,
                    'message_id' => $message->id,
                    'message' => $isGroup
                        ? $senderName . ' a envoyé un message dans ' . $conversationLabel
                        : $senderName . ' vous a envoyé un message',
                    'est_lu' => false,
                ]);
            }
        }

        $payload = $message->toArray();
        $payload['fichier_url'] = $filePath ? asset('storage/' . $filePath) : null;

        return response()->json($payload);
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
        $message = Message::findOrFail($id);
        $conversation = $message->conversation;

        if ($conversation && $conversation->type === 'groupe') {
            if ((int) $conversation->cree_par !== (int) Auth::id()) {
                return response()->json(['message' => 'Seul le créateur du groupe peut supprimer un message'], 403);
            }
        } else {
            if ((int) $message->expediteur_id !== (int) Auth::id()) {
                return response()->json(['message' => 'Non autorisé'], 403);
            }
        }

        $message->delete();
        return response()->json(['message'=>'Message supprime']);
    }
}
