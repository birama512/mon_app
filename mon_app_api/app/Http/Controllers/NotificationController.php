<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json(['message' => 'Non authentifie'], 401);
        }

        return response()->json(
            Notification::with('conversation:id,type')
                ->where('user_id', $user->id)
                ->latest()
                ->get()
        );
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
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $userId = Auth::id();

        $notification = Notification::where('user_id', $userId)->findOrFail($id);
        $notification->update(['est_lu' => true]);

        return response()->json($notification);
    }

    /**
     * Mark all current user's notifications as read.
     */
    public function markAllAsRead()
    {
        $userId = Auth::id();

        Notification::where('user_id', $userId)
            ->where('est_lu', false)
            ->update(['est_lu' => true]);

        return response()->json(['message' => 'Notifications marquées comme lues']);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        Notification::where('user_id', Auth::id())->where('id', $id)->delete();
        return response()->json(['message' => 'notification supprimee']);
    }
}
