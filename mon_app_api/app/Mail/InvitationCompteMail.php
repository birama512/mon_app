<?php

namespace App\Mail;

use App\Models\Invitation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InvitationCompteMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Invitation $invitation,
        public string $inscriptionUrl
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Invitation a creer votre compte"
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.invitation-compte'
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
