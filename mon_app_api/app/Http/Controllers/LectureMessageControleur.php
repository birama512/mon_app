<?php

namespace App\Http\Controllers;

use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LectureMessageControleur extends Controller
{
    public function lire($id){
        $message=Message::findOrFail($id);
        $message->lecteurs()->syncWithoutDetaching(
            [
                Auth::id()=>['lu_a'=>now()]
            ]
        );
        return response()->json(['message'=>'message marque comme lu']);
    }
}
