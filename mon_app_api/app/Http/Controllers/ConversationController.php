<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        /** @var User|null $user */
        $user=Auth::user();
        if(!$user){
            return response()->json(['message','non authentifie']);
        }
        $query = $user->conversations()->with(['users', 'messages.lecteurs']);
        
        // Filter by type if provided
        if ($request->has('type')) {
            $query->where('type', $request->input('type'));
        }
        
        $conversations = $query->get();
        return response()->json($conversations);
    }

    /**
     * Mark all received messages in a conversation as read by the current user.
     */
    public function markAsRead(string $id)
    {
        $userId = Auth::id();

        $conversation = Conversation::whereHas('users', function ($query) use ($userId) {
            $query->where('user_id', $userId);
        })->findOrFail($id);

        $messagesToMark = $conversation->messages()
            ->where('expediteur_id', '!=', $userId)
            ->get();

        foreach ($messagesToMark as $message) {
            /** @var \App\Models\Message $message */
            $message->lecteurs()->syncWithoutDetaching([
                $userId => ['lu_a' => now()],
            ]);
        }

        Notification::where('user_id', $userId)
            ->where('conversation_id', $conversation->id)
            ->where('est_lu', false)
            ->update(['est_lu' => true]);

        return response()->json(['message' => 'Conversation marquée comme lue']);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate(
            [
                'type'=>'required|in:privee,groupe',
                'nom'=>'nullable|string',
                'users'=>'required|array',
                'photo'=>'nullable|string'
            ]
        );
        $users = collect($request->input('users', []))->filter()->unique()->values()->all();

        if (in_array(Auth::id(), $users)) {
            return response()->json(['message' => 'Impossible de créer une conversation avec vous-même'], 422);
        }

        $conversation = Conversation::create([
            'type' => $request->type,
            'cree_par' => Auth::id(),
            'nom' => $request->nom,
            'photo' => $request->photo,
        ]);

        $conversation->users()->attach(array_merge($users, [Auth::id()]));
        return response()->json($conversation->load(['users', 'messages.lecteurs']));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return response()->json(Conversation::with(['users','messages.lecteurs'])->findOrFail($id));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $conversation = Conversation::findOrFail($id);

        if ($conversation->type !== 'groupe') {
            return response()->json(['message' => 'Seuls les groupes peuvent être modifiés'], 422);
        }

        if ((int) $conversation->cree_par !== (int) Auth::id()) {
            return response()->json(['message' => 'Seul le créateur du groupe peut modifier les paramètres'], 403);
        }

        $validated = $request->validate([
            'nom' => 'nullable|string|max:255',
            'photo' => 'nullable|image|max:5120',
        ], [
            'photo.image' => 'La photo doit être une image',
            'photo.max' => 'La photo ne doit pas dépasser 5 Mo',
        ]);

        $photoPath = $conversation->photo;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('group-photos', 'public');
        }

        $conversation->update([
            'nom' => $validated['nom'] ?? $conversation->nom,
            'photo' => $photoPath,
        ]);

        return response()->json($conversation->load(['users', 'messages.lecteurs']));
    }

    
    public function destroy(string $id)
    {
        $conversation = Conversation::findOrFail($id);

        // Autoriser uniquement les membres de la conversation
        $isMember = $conversation->users()->where('user_id', Auth::id())->exists();
        if (!$isMember) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $conversation->delete();
        return response()->json(['message'=>'conversation supprimee']);
    }

    /**
     * Add a member to a group conversation
     */
    public function addMember(Request $request, string $id)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id'
        ]);

        $conversation = Conversation::findOrFail($id);
        
        // Vérifier que c'est un groupe
        if ($conversation->type !== 'groupe') {
            return response()->json(['message' => 'Impossible d\'ajouter un membre à une conversation privée'], 422);
        }

        // Vérifier que l'utilisateur n'est pas déjà membre
        if ($conversation->users()->where('user_id', $request->user_id)->exists()) {
            return response()->json(['message' => 'Cet utilisateur est déjà membre du groupe'], 422);
        }

        $conversation->users()->attach($request->user_id);
        return response()->json(['message' => 'Membre ajouté', 'conversation' => $conversation->load(['users', 'messages.lecteurs'])]);
    }

    /**
     * Remove a member from a group conversation
     */
    public function removeMember(Request $request, string $id)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id'
        ]);

        $conversation = Conversation::findOrFail($id);
        
        // Vérifier que c'est un groupe
        if ($conversation->type !== 'groupe') {
            return response()->json(['message' => 'Impossible de retirer un membre d\'une conversation privée'], 422);
        }

        $conversation->users()->detach($request->user_id);
        return response()->json(['message' => 'Membre retiré', 'conversation' => $conversation->load(['users', 'messages.lecteurs'])]);
    }

    /**
     * Leave a group conversation
     */
    public function leaveGroup(string $id)
    {
        $conversation = Conversation::findOrFail($id);
        
        // Vérifier que c'est un groupe
        if ($conversation->type !== 'groupe') {
            return response()->json(['message' => 'Impossible de quitter une conversation privée'], 422);
        }

        // Retirer l'utilisateur courant du groupe
        $conversation->users()->detach(Auth::id());
        
        return response()->json(['message' => 'Vous avez quitté le groupe']);
    }

    /**
     * Delete a group conversation
     */
    public function deleteGroup(string $id)
    {
        $conversation = Conversation::findOrFail($id);
        
        // Vérifier que c'est un groupe
        if ($conversation->type !== 'groupe') {
            return response()->json(['message' => 'Impossible de supprimer une conversation privée'], 422);
        }

        // Vérifier que l'utilisateur est le créateur
        if ($conversation->cree_par !== Auth::id()) {
            return response()->json(['message' => 'Seul le créateur du groupe peut le supprimer'], 403);
        }

        $conversation->delete();
        return response()->json(['message' => 'Groupe supprimé']);
    }
}
