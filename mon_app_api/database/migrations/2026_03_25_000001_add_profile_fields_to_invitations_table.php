<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            if (!Schema::hasColumn('invitations', 'nom')) {
                $table->string('nom')->nullable()->after('id');
            }

            if (!Schema::hasColumn('invitations', 'prenom')) {
                $table->string('prenom')->nullable()->after('nom');
            }

            if (!Schema::hasColumn('invitations', 'poste')) {
                $table->string('poste')->nullable()->after('prenom');
            }

            if (!Schema::hasColumn('invitations', 'service')) {
                $table->string('service')->nullable()->after('poste');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $toDrop = [];

            foreach (['nom', 'prenom', 'poste', 'service'] as $column) {
                if (Schema::hasColumn('invitations', $column)) {
                    $toDrop[] = $column;
                }
            }

            if (!empty($toDrop)) {
                $table->dropColumn($toDrop);
            }
        });
    }
};
