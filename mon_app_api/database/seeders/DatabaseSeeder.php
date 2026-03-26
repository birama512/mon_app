<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        $users = [
            ['name' => 'Alioune Ndiaye', 'email' => 'aliounendiaye@gmail.com', 'password' => Hash::make('aliounendiaye'), 'role' => 'admin', 'poste' => 'Admin', 'service' => 'Direction'],
            ['name' => 'Awa Diouf', 'email' => 'awadiouf@gmail.com', 'password' => Hash::make('awadiouf'), 'role' => 'user', 'poste' => 'Membre', 'service' => 'Support'],
            ['name' => 'Fallou Thioune', 'email' => 'fallouthioune@gmail.com', 'password' => Hash::make('fallouthioune'), 'role' => 'user', 'poste' => 'Membre', 'service' => 'Commercial'],
            ['name' => 'Ngone Fall Sow', 'email' => 'ngonefallsow@gmail.com', 'password' => Hash::make('ngonefallsow'), 'role' => 'user', 'poste' => 'Membre', 'service' => 'Marketing'],
            ['name' => 'Ndeye Khady Syll', 'email' => 'ndeyekhadysyll@gmail.com', 'password' => Hash::make('ndeyekhadysyll'), 'role' => 'user', 'poste' => 'Membre', 'service' => 'Marketing'],
            ['name' => 'Mohamed Ndiaye', 'email' => 'mohamedndiaye@gmail.com', 'password' => Hash::make('mohamedndiaye'), 'role' => 'user', 'poste' => 'Membre', 'service' => 'Marketing'],
        ];

        foreach ($users as $user) {
            User::updateOrCreate([
                'email' => $user['email'],
            ], $user);
        }
    }
}
