<!doctype html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invitation</title>
</head>
<body style="font-family: Arial, sans-serif; background: #f5f7fb; margin: 0; padding: 24px; color: #1f2937;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
        <tr>
            <td style="background: #0f4c81; color: #ffffff; padding: 18px 22px; font-size: 20px; font-weight: 700;">
                Invitation a creer votre compte
            </td>
        </tr>
        <tr>
            <td style="padding: 22px; line-height: 1.55; font-size: 15px;">
                <p style="margin-top: 0;">Bonjour {{ $invitation->prenom }} {{ $invitation->nom }},</p>

                <p>
                    Vous avez ete invite(e) sur la plateforme. Cliquez sur le bouton ci-dessous pour creer votre compte.
                </p>

                <p style="margin: 26px 0;">
                    <a href="{{ $inscriptionUrl }}" style="display: inline-block; background: #0f69c9; color: #ffffff; text-decoration: none; padding: 11px 16px; border-radius: 8px; font-weight: 700;">
                        Creer mon compte
                    </a>
                </p>

                <p style="margin: 0 0 8px; font-size: 13px; color: #4b5563;">
                    Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :
                </p>
                <p style="margin: 0; font-size: 13px; word-break: break-all;">
                    <a href="{{ $inscriptionUrl }}" style="color: #0f69c9;">{{ $inscriptionUrl }}</a>
                </p>
            </td>
        </tr>
    </table>
</body>
</html>
