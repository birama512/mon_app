<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class UserController extends Controller
{
    /**
     * Return lightweight contact list for authenticated users.
     */
    public function contacts()
    {
        $connectedUser = Auth::user();

        if (!$connectedUser) {
            return response()->json(['message' => 'Non authentifie'], 401);
        }

        return response()->json(
            User::query()
                ->select(['id', 'name', 'email', 'role', 'poste'])
                ->where('id', '!=', $connectedUser->id)
                ->orderBy('name')
                ->get()
        );
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user = Auth::user();

        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Accès refusé : administrateur requis'], 403);
        }

        return response()->json(User::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return response()->json(User::findOrFail($id));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $connectedUser = Auth::user();
        $user = User::findOrFail($id);

        if (!$connectedUser || ((int) $connectedUser->id !== (int) $user->id && $connectedUser->role !== 'admin')) {
            return response()->json(['message' => 'Acces refuse'], 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'poste' => ['nullable', 'string', 'max:255'],
            'photo_profil' => ['nullable', 'image', 'max:4096'],
            'remove_photo' => ['nullable', 'boolean'],
        ], [
            'photo_profil.image' => 'La photo doit être une image',
            'photo_profil.max' => 'La photo ne doit pas dépasser 4 Mo',
        ]);

        if ($request->boolean('remove_photo')) {
            if ($user->photo_profil) {
                Storage::disk('public')->delete($user->photo_profil);
            }
            $validated['photo_profil'] = null;
        }

        if ($request->hasFile('photo_profil')) {
            if ($user->photo_profil) {
                Storage::disk('public')->delete($user->photo_profil);
            }
            $validated['photo_profil'] = $request->file('photo_profil')->store('profiles', 'public');
        }

        $user->update($validated);
        return response()->json($user);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        User::destroy($id);
        return response()->json(['message'=>'utilisateur suprimé']);
    }
}
