<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $groupsWithoutName = DB::table('conversations')
            ->select('id')
            ->where('type', 'groupe')
            ->where(function ($query) {
                $query->whereNull('nom')->orWhere('nom', '');
            })
            ->get();

        foreach ($groupsWithoutName as $group) {
            DB::table('conversations')
                ->where('id', $group->id)
                ->update(['nom' => 'Groupe #' . $group->id]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Intentionally left empty to avoid clearing user-defined names.
    }
};
